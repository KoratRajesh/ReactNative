import * as Haptics from 'expo-haptics';

import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CenterModal,
  CenterModalRef,
  ScreenFrame,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import {
  SchmoozedYouCacheData,
  SchmoozedYouMatchesV2QueryData,
  ShortcutProfilesQueryData,
  useBlockUserMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSyBucketData,
  useGetProfileFullData,
  useInitDataMutation,
  useMatchFeedbackNudge,
  useReactToMatchMutation,
  useSchmoozedYouDataHandler,
  useUndoProfileQuery,
  useUserDetailsQuery,
  useViewProfileMutation,
} from '@hooks';
import { AISearchResultsQueryData } from '@hooks/matchData/useSchmoozedYouAISearch';
import { UndoProfileQueryData } from '@hooks/matchData/useUndoProfileQuery';
import { AnalyticsManager, EventEnum } from '@managers';
import { ReportProfileSheets } from '@navigation/flows/Common';
import {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { ConfirmationModal } from '@navigation/flows/Onboarding/components';
import { PendingMatchCard } from '@navigation/flows/PostOnboarding/components';
import { PendingMatchRef } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/types';
import {
  UgcProfileSheet,
  VerifiedBottomSheet,
} from '@navigation/flows/PostOnboarding/screens/MatchRec/components';
import { useQueryClient } from '@providers';
import { useFocusEffect } from '@react-navigation/native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { MatchReaction } from '@types';
import { QueryKeyGenerator } from '@utils';
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  Dimensions,
  Modal,
  View,
} from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { TooltipUndoTips } from '../Home/screens/SchmoozedYouMatches/components';
import { useCalculateSyGrid } from '../Home/screens/SchmoozedYouMatches/hooks';
import { getDedupedPendingMatches } from '../MatchRec/MatchRecScreen';
import { Header, MatchSuccessModal } from './components';
import styles from './styles';
import type { Props } from './types';
import remoteConfig from '@react-native-firebase/remote-config';

const UndoYourSnoozeModal = lazy(() =>
  import('@navigation/flows/PostOnboarding/screens/MatchRec/components').then(
    (module) => ({
      default: module.UndoYourSnoozeModal,
    })
  )
);

const { width, height } = Dimensions.get('screen');
const snapPercent = ((width + 44 + 65) * 100) / height;

const ReactToMatchScreen = ({ route, navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { indexOfMatch, from = '' } = route.params;
  const isFromShortcut = from === 'shortcut';
  let { item: currentMatch } = route.params;
  const { data: fullViewData } = useGetProfileFullData();
  const { getDataForUserIds } = useSchmoozedYouDataHandler();
  const userId = currentMatch?.otherUserProfile?.userId;
  currentMatch =
    fullViewData?.[currentMatch?.otherUserProfile?.userId] || currentMatch;

  const isFromAiSearch = from === 'aiSearch';
  const isFromUndo = from === 'undo_snooze';
  const ugcRef = useRef<BottomSheetRef>(null);
  const reportProfileRef = useRef<ReportSheetRef>(null);
  const verifiedRef = useRef<BottomSheetRef>(null);
  const successMatchRef = useRef<BottomSheetRef>(null);
  const pendingMatchRef = useRef<PendingMatchRef>(null);
  const actionRef = useRef<string>('');
  const queryClient = useQueryClient();
  const confirmationModalRef = useRef<CenterModalRef>(null);
  const screenStartTimeRef = useRef<number>(0);

  const { data: config } = useFetchInitData();
  const shouldShowModal = useRef(false);
  const { mutate: viewProfileMutate } = useViewProfileMutation({
    onSuccess: (data) => {
      if (typeof data !== 'boolean') checkSchmoozeNudge(data ?? {});
    },
  });
  const { setMatchFeedbackNudge } = useMatchFeedbackNudge();
  const { mutate: initMutate } = useInitDataMutation();

  const { checkForRefetch } = useFetchSyBucketData();
  const { calculateNextMatch } = useCalculateSyGrid();
  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const syFullViewThreshold = useMemo(
    () => config?.syFullViewNudgeToSchmoozeThreshold ?? 0,
    [config?.syFullViewNudgeToSchmoozeThreshold]
  );

  const { mutate } = useReactToMatchMutation({
    // this function (onMutate) is called at the end of the original onMutation function
    onMutate: () => {
      if (!!config && !config?.userAppConfig.firstSchmoozedYouMatchShown) {
        initMutate({
          firstSchmoozedYouMatchShown: true,
        });
      }
      if (isFromShortcut) {
        if (
          actionRef.current === 'schmooze' ||
          actionRef.current === 'superlike'
        ) {
          successMatchRef.current?.present();
        } else {
          navigateToShortcutNextProfile();
        }
      } else if (isFromAiSearch) {
        // Remove current match from cache BEFORE navigating to next
        const matchId = currentMatch?.otherUserProfile?.userId ?? -1;
        const queries = queryClient.getQueryCache().findAll({
          predicate: (query) => {
            const queryKey = query.queryKey as string[];
            return (
              queryKey.length >= 3 &&
              queryKey[0] === 'ai' &&
              queryKey[1] === 'search' &&
              queryKey[2] === 'results'
            );
          },
        });
        queries.forEach((query) => {
          const oldData = queryClient.getQueryData<AISearchResultsQueryData>(
            query.queryKey
          );
          if (!oldData?.sy_matches) return;

          const filteredMatches = oldData.sy_matches.filter(
            (item) => item?.otherUserProfile?.userId !== matchId
          );

          // Remove cache if no matches left, so it refetches on next search
          if (filteredMatches.length === 0) {
            queryClient.removeQueries({ queryKey: query.queryKey });
          } else {
            queryClient.setQueryData(query.queryKey, {
              ...oldData,
              sy_matches: filteredMatches,
            });
          }
        });
        setTimeout(() => {
          navigateToAiSearchNextProfile();
        }, 500);
      } else {
        handlePostMatchAction();
      }
    },
    onSuccess: (data) => {
      checkForRefetch();
      if (isFromUndo) {
        const undosLeft = data?.itemsAvailable?.undoSnooze ?? 0;
        setTimeout(() => {
          Toast.show({
            topOffset: top * 2,
            type: 'infoToast',
            props: {
              text1: `${undosLeft} Undo snooze left`,
              bgColor: colors.common.black,
              text1Color: colors.common.white,
              text1Style: {
                fontSize: 10,
              },
            },
          });
        }, 1000);
      }
    },
    onError: () => {
      onSetUndoProfile();
    },
  });

  const checkSchmoozeNudge = useCallback(
    (list: Record<string, number>) => {
      const userId = route?.params?.item?.otherUserProfile?.userId;
      if (syFullViewThreshold > 0 && list[userId] === syFullViewThreshold) {
        shouldShowModal.current = true;
      }
    },
    [syFullViewThreshold, route?.params?.item?.otherUserProfile?.userId]
  );

  const handlePostMatchAction = useCallback(() => {
    if (actionRef.current === 'snooze') {
      const nextMatch = calculateNextMatch(
        indexOfMatch,
        currentMatch?.otherUserProfile?.userId
      );

      if (!nextMatch || isFromUndo) {
        navigateToPrevScreen();
        return;
      }

      navigation.replace('ReactToMatch', {
        item: nextMatch,
        indexOfMatch: indexOfMatch,
      });
      return;
    }
    if (actionRef.current === 'schmooze' || actionRef.current === 'superlike') {
      successMatchRef.current?.present();
      return;
    }
  }, [
    isFromUndo,
    calculateNextMatch,
    indexOfMatch,
    currentMatch?.otherUserProfile?.userId,
    navigation,
    navigateToPrevScreen,
  ]);

  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onMutate: () => {
      onSetUndoProfile();
      reportProfileRef.current?.dismissAll();
      checkForRefetch();
      navigateToPrevScreen();
      return true;
    },
    onSuccess: () => {
      const matchId = currentMatch?.otherUserProfile?.userId ?? -1;
      const queries = queryClient.getQueryCache().findAll({
        predicate: (query) => {
          const queryKey = query.queryKey as string[];
          return (
            queryKey.length >= 3 &&
            queryKey[0] === 'ai' &&
            queryKey[1] === 'search' &&
            queryKey[2] === 'results'
          );
        },
      });
      queries.forEach((query) => {
        const oldData = queryClient.getQueryData<AISearchResultsQueryData>(
          query.queryKey
        );
        if (!oldData?.sy_matches) return;

        const filteredMatches = oldData.sy_matches.filter(
          (item) => item?.otherUserProfile?.userId !== matchId
        );

        // Remove cache if no matches left, so it refetches on next search
        if (filteredMatches.length === 0) {
          queryClient.removeQueries({ queryKey: query.queryKey });
        } else {
          queryClient.setQueryData(query.queryKey, {
            ...oldData,
            sy_matches: filteredMatches,
          });
        }
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Toast.show({
        type: 'successToast',
        text1: 'Profile reported',
        text2: 'We will take appropriate actions',
      });
    },
  });

  useFocusEffect(
    useCallback(() => {
      if (!screenStartTimeRef.current) screenStartTimeRef.current = Date.now();
    }, [])
  );

  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/active|inactive/) &&
        nextAppState === 'background'
      ) {
        backgroundStartTime.current = Date.now();
      }
      if (
        appState.current === 'background' &&
        nextAppState.match(/active|inactive/)
      ) {
        if (backgroundStartTime.current) {
          const timeSpent = Date.now() - backgroundStartTime.current;
          setTotalBackgroundTime((prev) => prev + timeSpent);
          backgroundStartTime.current = null;
        }
      }
      appState.current = nextAppState;
    };
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [totalBackgroundTime]);

  const onSetUndoProfile = useCallback(
    (action?: MatchReaction) => {
      queryClient.setQueryData(
        QueryKeyGenerator.UndoSnoozeProfiles(),
        (oldData: UndoProfileQueryData | undefined) => {
          const profile = action === 'snooze' ? currentMatch : undefined;
          return { ...oldData, schmoozedYou: profile };
        }
      );
    },
    [currentMatch, queryClient]
  );

  const { data: incognitoStatus = false } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const { data: userDetails } = useUserDetailsQuery({});
  const { data: availableItems } = useFetchAvailableItems();
  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;
  const shortcutUserVarient =
    remoteConfig().getString('shortcut_quick_action_variant') || 'A';
  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';

  const undoInfo = useUndoProfileQuery({});
  const undoProfile = undoInfo?.schmoozedYou;
  const undoVariant = undoInfo?.userVariant;

  const logScreenEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      const noOfInterests =
        currentMatch?.otherUserProfile?.userInterests?.length ?? 0;
      const noOfInsights =
        currentMatch?.otherUserProfile?.userMemeInsights?.length ?? 0;
      const myZodiac = userDetails?.sunsign ?? '';
      const u2Zodiac = currentMatch?.otherUserProfile?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
      const otherUser = currentMatch?.otherUserProfile;
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          incognito_mode: incognitoStatus ? 'on' : 'off',
          current_location: currentMatch?.matchDetails?.locationText,
          current_match_location: currentMatch?.otherUserProfile?.matchCity,
          used_travel_pass: currentMatch?.matchDetails?.isUsingTravelPass,
          screen_ab_exp_variant: userType,
          interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
          insight_section_present: noOfInsights > 0 ? 'yes' : 'no',
          no_of_interests: noOfInterests,
          user_zodiac: myZodiac || 'not visible',
          other_user_zodiac: u2Zodiac || 'not visible',
          are_zodiacs_same: areZodiacsSame,
          screen_ab_exp_name: 'ai_compliment_variant',
          screen_ab_platform: 'Firebase',
          screen: 'SchmoozedYou',
          profile_completion: otherUser?.profileCompletionPercentage ?? 0,
          profile_verified: otherUser?.isProfileVerified ?? false,
          photo_count: otherUser?.userMedia?.length ?? 0,
          prompt_count: otherUser?.bioPromptResponses?.length ?? 0,
          otherUserId: otherUser?.userId ?? -1,
          myUserId: userDetails?.userId ?? -1,
          myGender: userDetails?.gender ?? '',
          otherUserGender: otherUser?.gender ?? '',
          is_popular_profile:
            otherUser?.popularProfileMeta?.isPopularProfile ?? false,
          other_profile_likeness: otherUser?.likeabilityPercentage ?? 0,
          reactions_on_other_profile: otherUser?.matchActionOnUserCount ?? 0,
          tag_name: otherUser?.activityStatus ? 'active_match' : undefined,
          premium_interaction: currentMatch?.matchUserActions?.isSuperliked
            ? 'superliked'
            : currentMatch?.matchUserActions?.compliments?.length > 0
            ? 'complimented'
            : currentMatch?.matchUserActions?.pokeNote
            ? 'poked'
            : undefined,
          matchType:
            route.params.type === 'pending' ? 'match_rec' : 'u1_match_rec',
          from_shortcut: isFromShortcut,
          ...(isFromShortcut && {
            screen_ab_exp_variant: shortcutUserVarient,
            screen_ab_exp_name: 'shortcut_quick_action_variant',
            screen_ab_platform: 'Firebase',
          }),
          is_snoozed_profile: isFromUndo,
          undo_balance: totalUndosLeft,
          ab_exp: 'quick_action_button',
          ab_exp_var: config?.matchreactionFabVariant ?? 'A',
          undo_button_state: isFromUndo
            ? 'NA'
            : undoProfile
            ? 'enabled'
            : 'disabled',
          undo_ab_exp_variant: undoVariant,
          other_user_id: otherUser?.userId,
          is_poke_profile: currentMatch?.matchUserActions?.pokeNote
            ? 'yes'
            : 'no',
          ...(properties ?? {}),
        },
      });
    },
    [
      config?.matchreactionFabVariant,
      currentMatch?.matchDetails?.isUsingTravelPass,
      currentMatch?.matchDetails?.locationText,
      currentMatch?.matchUserActions?.compliments?.length,
      currentMatch?.matchUserActions?.isSuperliked,
      currentMatch?.matchUserActions?.pokeNote,
      currentMatch?.otherUserProfile,
      incognitoStatus,
      isFromShortcut,
      isFromUndo,
      route.params.type,
      shortcutUserVarient,
      totalUndosLeft,
      undoProfile,
      undoVariant,
      userDetails?.gender,
      userDetails?.sunsign,
      userDetails?.userId,
      userType,
    ]
  );

  const fireReactMutation = useCallback(
    async (type: MatchReaction) => {
      const rawTimeSpent =
        screenStartTimeRef.current > 0
          ? Date.now() - screenStartTimeRef.current
          : 0;
      const timeSpent = Math.max(rawTimeSpent - totalBackgroundTime, 0);
      actionRef.current = type;
      const filterKey =
        primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
      const queryData =
        queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
          QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey)
        );
      const mixpanelKey = queryData?.filterConfig.filters.find(
        (filter) =>
          filter.key ===
          primitiveStorage.getString(MetaInfoStorageKeys.SYFilter)
      )?.mixpanelKey;
      logScreenEvent(EventEnum.MatchRecCard, 'React to schmoozed you match', {
        match_reaction: type,
        filter: mixpanelKey,
        match_id: currentMatch?.otherUserProfile.userId ?? -1,
      });
      setMatchFeedbackNudge({
        name: currentMatch?.otherUserProfile.firstName ?? '',
        photoUrl: currentMatch?.otherUserProfile.userMedia[0]?.photoUrl ?? '',
        userId: currentMatch?.otherUserProfile.userId ?? -1,
        itsSchmooze: type !== 'snooze',
      });
      onSetUndoProfile(type);
      mutate({
        matchId: currentMatch?.otherUserProfile.userId ?? -1,
        isVerified: currentMatch?.otherUserProfile.isProfileVerified ?? false,
        payload: {
          matchReaction: type,
          screenType: isFromAiSearch
            ? 'AI_SEARCH'
            : isFromShortcut
            ? 'SHORTCUT'
            : 'SCHMOOZED_YOU',
          status: type,
          extendedFeature: isFromUndo ? 1 : undefined,
          userActions: { isSuperliked: type === 'superlike' },
          screenTimeMs: timeSpent,
        },
      });
    },
    [
      logScreenEvent,
      currentMatch?.otherUserProfile.firstName,
      currentMatch?.otherUserProfile.isProfileVerified,
      currentMatch?.otherUserProfile.userId,
      currentMatch?.otherUserProfile.userMedia,
      isFromAiSearch,
      isFromShortcut,
      mutate,
      onSetUndoProfile,
      queryClient,
      setMatchFeedbackNudge,
      totalBackgroundTime,
      isFromUndo,
    ]
  );

  const openUndoPurchase = useCallback(() => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'UNDO_SNOOZE',
        isSwipeable: false,
        source: 'Schmoozed You Screen',
      },
    });
  }, [navigation]);

  const onActionPress = useCallback(
    async (type: MatchReaction) => {
      if (isFromUndo && totalUndosLeft < 1) {
        openUndoPurchase();
        return;
      }
      shouldShowModal.current = false;
      await fireReactMutation(type);
    },
    [fireReactMutation, isFromUndo, openUndoPurchase, totalUndosLeft]
  );

  const openVerifiedSheet = () => {
    logScreenEvent(EventEnum.MatchRecCard, 'Other User Verified Button');
    verifiedRef.current?.present();
  };

  const reportProfile = useCallback(
    async (data: ReportFnProps) => {
      logScreenEvent(EventEnum.MatchRecCard, 'Report Profile', {
        otherUserId: currentMatch?.otherUserProfile.userId ?? -1,
        reason: data.l1Reason,
      });
      await unmatchMutate({
        userId: currentMatch?.otherUserProfile.userId ?? -1,
        isReport: data.isReport ?? true,
        reportReason: data.l1Reason,
        reportSubReason: data.l2Reason,
        reportReasonMoreText: data.otherReason,
        reportedFromFlow: isFromAiSearch ? 'AI_SEARCH' : 'scm_you_match',
        isVerified: currentMatch?.otherUserProfile.isProfileVerified ?? false,
      });
    },
    [
      logScreenEvent,
      currentMatch?.otherUserProfile.isProfileVerified,
      currentMatch?.otherUserProfile.userId,
      isFromAiSearch,
      unmatchMutate,
    ]
  );

  const onReportPress = () => reportProfileRef.current?.openL1Sheet();

  const navigateToChatScreen = () => {
    if (!currentMatch?.matchDetails.chatroomId) return;
    navigation.replace('ChatMessages', {
      screen: 'NonCSChatMessagesList',
      params: {
        chatRoomId: currentMatch?.matchDetails.chatroomId ?? '',
        fromSchmoozedYou: true,
      },
    });
    successMatchRef.current?.dismiss();
  };

  // useScreenCapture();
  const openTimesVisitModal = useCallback(() => {
    logScreenEvent(EventEnum.ThreeTimesVisitModal, 'Appear');
    shouldShowModal.current = false;
    confirmationModalRef.current?.present();
  }, [logScreenEvent]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      const isPokeProfile = !!currentMatch?.matchUserActions?.pokeNote;

      if (shouldShowModal.current && !isPokeProfile && !isFromUndo) {
        e.preventDefault();
        openTimesVisitModal();
      } else {
        if (!isUndoProfileOpen.current) {
          logScreenEvent(EventEnum.MatchesTab, 'Back Button');
        }
        queryClient.setQueryData<SchmoozedYouCacheData>(
          QueryKeyGenerator.SchmoozedYouCache(),
          (prev) => {
            if (!prev) return prev;
            const newProfileVisitSet = new Set(prev.profileVisitSet);
            newProfileVisitSet.add({
              userId: currentMatch?.otherUserProfile.userId ?? -1,
              didTakeAction: !!actionRef.current,
            });

            // if the user has taken any action, clear the set
            if (actionRef.current.length > 0) {
              newProfileVisitSet.clear();
            }

            return {
              ...prev,
              didVisitProfileInLastVisit: true,
              didSchmoozeSomeoneInLastVisit: actionRef.current === 'schmooze',
              profileVisitSet: newProfileVisitSet,
              isGoingToReactToMatch: false,
            };
          }
        );
      }
    });
    return () => {
      listener();
    };
  }, [
    logScreenEvent,
    currentMatch?.matchUserActions?.pokeNote,
    currentMatch?.otherUserProfile.userId,
    isFromUndo,
    navigation,
    openTimesVisitModal,
    queryClient,
  ]);

  const onPressCancel = () => {
    confirmationModalRef.current?.dismiss();
    navigateToPrevScreen();
  };

  const onPressConfirm = useCallback(async () => {
    confirmationModalRef.current?.dismiss();
    logScreenEvent(EventEnum.ThreeTimesVisitModal, 'Schmooze');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onActionPress('schmooze');
  }, [onActionPress, logScreenEvent]);

  useEffect(() => {
    viewProfileMutate({
      payload: {
        flow_name: isFromShortcut
          ? 'SHORTCUT_FULL_VIEW'
          : isFromAiSearch
          ? 'AI_SEARCH_FULL_VIEW'
          : currentMatch.matchUserActions.pokeNote
          ? 'POKE_FULL_VIEW'
          : 'SY_FULL_VIEW',
        other_user_ids: [route.params.item.otherUserProfile.userId],
      },
    });
  }, [
    currentMatch.matchUserActions.pokeNote,
    isFromAiSearch,
    isFromShortcut,
    route.params,
    viewProfileMutate,
  ]);

  //Shortcut Continuous Flow
  const [shortcutProfileIndex, setShortcutProfileIndex] = useState<
    number | null
  >(null);
  const callNextProfileAction = useRef(false);
  const findShortcutProfileIndex = useCallback(() => {
    if (shortcutProfileIndex !== null) return;
    const profilesList = queryClient.getQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches()
    );
    const filterList = getDedupedPendingMatches(profilesList);
    if (filterList.length === 0) return;
    const liveIndex = filterList.findIndex(
      (p) =>
        p.otherUserProfile.userId === currentMatch?.otherUserProfile?.userId
    );
    setShortcutProfileIndex(liveIndex >= 0 ? liveIndex : null);
  }, [queryClient, currentMatch, shortcutProfileIndex]);

  const navigateToAiSearchNextProfile = useCallback(async () => {
    if (actionRef.current !== 'snooze') {
      successMatchRef.current?.present();
      return;
    }
    const searchTerm = primitiveStorage.getString(
      MetaInfoStorageKeys.AISearchTerm
    );
    let profilesList = queryClient.getQueryData<AISearchResultsQueryData>(
      QueryKeyGenerator.AISearchResults(searchTerm ?? '')
    );
    let filterList = profilesList?.sy_matches ?? [];
    const nextIndex = indexOfMatch;

    if (filterList.length === 0) {
      await queryClient.refetchQueries({
        queryKey: QueryKeyGenerator.AISearchResults(searchTerm ?? ''),
      });

      profilesList = queryClient.getQueryData<AISearchResultsQueryData>(
        QueryKeyGenerator.AISearchResults(searchTerm ?? '')
      );
      filterList = profilesList?.sy_matches ?? [];

      if (filterList.length === 0) {
        EventRegister.emit('match_explored');
        setTimeout(() => {
          navigateToPrevScreen();
        }, 500);
        return;
      }
    }

    if (nextIndex >= filterList.length) {
      navigateToPrevScreen();
      return;
    }
    const nextMatch = filterList[nextIndex];
    if (!nextMatch) {
      navigateToPrevScreen();
      return;
    }
    navigation.replace('ReactToMatch', {
      from: 'aiSearch',
      item: nextMatch,
      indexOfMatch: nextIndex,
    });
  }, [queryClient, indexOfMatch, navigation, navigateToPrevScreen]);
  const navigateToShortcutNextProfile = useCallback(() => {
    if (callNextProfileAction.current) return;
    callNextProfileAction.current = true;
    const profilesList = queryClient.getQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches()
    );
    const filterList = getDedupedPendingMatches(profilesList);
    if (filterList.length === 0) {
      return navigateToPrevScreen();
    }
    const liveIndex = filterList.findIndex(
      (p) =>
        p.otherUserProfile.userId === currentMatch?.otherUserProfile?.userId
    );
    let nextIndex: number = 0;
    if (liveIndex >= 0) {
      nextIndex = liveIndex + 1;
    } else if (shortcutProfileIndex) {
      nextIndex = shortcutProfileIndex;
    }
    if (nextIndex >= filterList.length) {
      nextIndex = 0;
    }
    if (nextIndex >= filterList.length) {
      return navigateToPrevScreen();
    }
    const nextMatch = filterList[nextIndex];
    const isSameProfile =
      nextMatch?.otherUserProfile?.userId ===
      currentMatch?.otherUserProfile?.userId;
    if (!nextMatch || isSameProfile) {
      return navigateToPrevScreen();
    }
    const isSchmooze = nextMatch.matchDetails.otherUserStatus ?? false;
    if (isSchmooze) {
      navigation.replace('ReactToMatch', {
        from: 'shortcut',
        item: nextMatch,
        indexOfMatch: nextIndex,
      });
    } else {
      navigation.replace('ShortcutMatch', {
        type: 'pending',
        parent: 'meme-swipe',
        userProfile: nextMatch,
      });
    }
  }, [
    currentMatch?.otherUserProfile?.userId,
    navigateToPrevScreen,
    navigation,
    queryClient,
    shortcutProfileIndex,
  ]);

  const onSuccessCallback = useCallback(
    (props?: Record<string, unknown>) => {
      if (props?.['call_ended_by'] !== 'back_button') {
        navigation.navigate('Home', {
          screen: 'Meet',
          params: { source: 'match_maker_widget' },
        });
      }
    },
    [navigation]
  );

  const onPressMatchMakerInfo = useCallback(
    (type: 'about_me' | 'ideal_match' | 'profile') => {
      if (type === 'profile') {
        navigation.navigate('Home', {
          screen: 'Meet',
          params: { source: 'match_maker_widget' },
        });
      } else {
        navigation.navigate('ProfileVoiceInput', {
          type,
          source: 'Match Maker Widget',
          onSuccess: onSuccessCallback,
          matchMakerSource: 'match_maker_widget',
        });
      }
    },
    [navigation, onSuccessCallback]
  );

  useEffect(() => {
    if (isFromShortcut) {
      findShortcutProfileIndex();
    }
  }, [findShortcutProfileIndex, isFromShortcut]);

  const onPressClose = useCallback(() => {
    logScreenEvent(EventEnum.MatchRecCard, 'Close Button', {
      screen: 'Schmoozed you screen',
    });
    navigateToPrevScreen();
  }, [logScreenEvent, navigateToPrevScreen]);

  const onDismissUndoInfo = useCallback(() => {
    setIsUndoInfoModalVisible(false);
  }, []);
  const [isUndoInfoModalVisible, setIsUndoInfoModalVisible] = useState(false);

  const isUndoProfileOpen = useRef(false);
  const onPressUndoSnooze = () => {
    logScreenEvent(EventEnum.MatchRecCard, 'Undo Button', {
      screen: 'Schmoozed you screen',
    });
    if (undoProfile) {
      // if (undoVariant === 'B' && totalUndosLeft < 1) {
      //   openUndoPurchase();
      //   return;
      // }
      const action =
        undoProfile.matchUserActions.compliments.length > 0
          ? 'Complimented'
          : undoProfile.matchUserActions.isSuperliked
          ? 'Supervibed'
          : undoProfile.matchUserActions.pokeNote
          ? 'Poked'
          : 'Liked';
      const noOfInterests =
        undoProfile?.otherUserProfile?.userInterests?.length ?? 0;
      const noOfInsights =
        undoProfile?.otherUserProfile?.userMemeInsights?.length ?? 0;
      const myZodiac = userDetails?.sunsign ?? '';
      const u2Zodiac = undoProfile?.otherUserProfile?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
      logScreenEvent(EventEnum.MatchesTab, 'Match card', {
        other_user_id: undoProfile.otherUserProfile.userId,
        action,
        profile_verified: undoProfile.otherUserProfile.isProfileVerified,
        premium_interaction: undoProfile.matchUserActions.isSuperliked
          ? 'superliked'
          : undoProfile.matchUserActions.compliments.length > 0
          ? 'complimented'
          : undoProfile.matchUserActions.pokeNote
          ? 'poked'
          : undefined,
        is_poke_profile: undoProfile.matchUserActions.pokeNote ? 'yes' : 'no',
        action_on_match: action,
        interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
        insight_section_present: noOfInsights > 0 ? 'yes' : 'no',
        no_of_interests: noOfInterests,
        user_zodiac: myZodiac || 'not visible',
        other_user_zodiac: u2Zodiac || 'not visible',
        are_zodiacs_same: areZodiacsSame,
      });
      isUndoProfileOpen.current = true;
      navigation.replace('ReactToMatch', {
        from: 'undo_snooze',
        item: undoProfile,
        indexOfMatch: indexOfMatch,
      });
    } else {
      setIsUndoInfoModalVisible(true);
    }
  };

  const loggedOpenEventsRef = useRef(false);
  useEffect(() => {
    if (currentMatch) {
      if (!loggedOpenEventsRef.current) {
        logScreenEvent(EventEnum.MatchRecCard, 'Profile Opened');
        loggedOpenEventsRef.current = true;
      }
    }
  }, [currentMatch, logScreenEvent]);

  const onPressVerify = useCallback(() => {
    logScreenEvent(EventEnum.MatchRecCard, 'Pressed verify from bottom sheet');
    navigation.navigate('ProfileVerification', {
      screen: 'PoseVerificationInstructions',
    });
  }, [logScreenEvent, navigation]);

  // Force refetch if currentMatch is null after 30 seconds
  useEffect(() => {
    if (currentMatch) return;

    const timeoutId = setTimeout(async () => {
      // Check again if currentMatch is still null after 30 seconds
      if (!currentMatch) {
        getDataForUserIds([userId ?? -1]);
      }
    }, 5000); // 30 seconds

    return () => {
      clearTimeout(timeoutId);
    };
  }, [currentMatch, getDataForUserIds, userId]);

  if (!currentMatch) {
    return (
      <ScreenFrame>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.common.transparent,
          }}
        >
          <ActivityIndicator color={colors.common.black} size="large" />
        </View>
      </ScreenFrame>
    );
  }

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, { paddingTop: Math.max(48, top) }]}>
          <View style={{ paddingHorizontal: 20 }}>
            <Header
              isUndoAvailable={!!undoProfile}
              showUndo={!isFromUndo && !!undoProfile}
              customTitle={
                isFromUndo ? (
                  <StyledText variant="h3">Your chance to Undo</StyledText>
                ) : undefined
              }
              onBackPress={navigateToPrevScreen}
              onPressUndoSnooze={onPressUndoSnooze}
            />
          </View>
          <PendingMatchCard
            ref={pendingMatchRef}
            data={currentMatch}
            isFromAiSearch={isFromAiSearch}
            isOnTop={false}
            isUndoProfile={isFromUndo}
            matchType="schmooze"
            openUgcSheet={() => ugcRef.current?.present()}
            openVerifiedSheet={openVerifiedSheet}
            variant="blue"
            onAction={onActionPress}
            onClosePress={onPressClose}
            onPressMatchMakerInfo={onPressMatchMakerInfo}
            onReportPress={onReportPress}
          />
        </View>
        <TooltipUndoTips
          isAvailable={!!undoProfile}
          wrapperStyle={{ right: 8 }}
        />
      </ScreenFrame>
      <BottomSheet
        ref={ugcRef}
        snapPoints={[`${snapPercent}%`]}
        backgroundComponent={({ ...props }) => (
          <UgcProfileSheet
            matchName={currentMatch?.otherUserProfile.firstName ?? ''}
            ugcData={currentMatch?.otherUserProfile.ugcUserData}
            imageSource={
              currentMatch?.otherUserProfile.userMedia[0]?.photoUrl ?? ''
            }
            {...props}
          />
        )}
      >
        {/* TODO: Rendering empty view is not the "ideal" solution */}
        <View />
      </BottomSheet>

      <ReportProfileSheets
        ref={reportProfileRef}
        flow="match"
        reportProfile={reportProfile}
      />

      <BottomSheet
        ref={successMatchRef}
        autoClose={false}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.arcticBlue,
        }}
      >
        <MatchSuccessModal
          forShortcut={isFromShortcut}
          navigateToChatScreen={navigateToChatScreen}
          navigateToPrevScreen={navigateToPrevScreen}
          navigateToShortcutNextProfile={navigateToShortcutNextProfile}
          routeParams={{
            matchId: currentMatch?.otherUserProfile.userId ?? -1,
            matchName: currentMatch?.otherUserProfile.firstName ?? '',
            chatRoomId: currentMatch?.matchDetails.chatroomId ?? '',
            matchProfilePicUrl:
              currentMatch?.otherUserProfile.userMedia?.[0]?.photoUrl ?? '',
            variant: 'blue',
            action: actionRef.current,
          }}
        />
      </BottomSheet>

      <BottomSheet ref={verifiedRef}>
        <VerifiedBottomSheet onPressVerify={onPressVerify} />
      </BottomSheet>
      <CenterModal ref={confirmationModalRef}>
        <ConfirmationModal
          exactMatch
          showPrimaryButton
          cancelText="Go back"
          confirmText="Schmooze"
          highlightWords={[currentMatch?.otherUserProfile.firstName ?? '']}
          subtitle={`You have seen this profile ${syFullViewThreshold} times, and may not see it again!`}
          icon={
            <FastImage
              source={require('@assets/images/common/unsee.webp')}
              style={styles.modalIconWrap}
            />
          }
          title={`Like ${
            currentMatch?.otherUserProfile.firstName ?? ''
          }? Schmooze now before you lose them`}
          onCancel={onPressCancel}
          onConfirm={onPressConfirm}
        />
      </CenterModal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isUndoInfoModalVisible}
      >
        <Suspense fallback={<View />}>
          <UndoYourSnoozeModal onClose={onDismissUndoInfo} />
        </Suspense>
      </Modal>
    </BottomSheetProvider>
  );
};

export default ReactToMatchScreen;
