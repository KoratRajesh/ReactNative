import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { AppState, AppStateStatus, Keyboard, Modal, View } from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  LoadingModal,
  ScreenFrame,
} from '@components';
import {
  ComplimentItemData,
  LocalComplimentData,
  ShortcutProfilesQueryData,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSingleFlowProducts,
  useInitDataMutation,
  useLocalComplimentData,
  useMatchFeedbackNudge,
  usePendingMatches,
  usePurchaseDropOffMutation,
  useReactToMatchMutation,
  useUserDetailsQuery,
  useWidgetEventsMutation,
} from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Compliment } from '@types';
import ComplimentHeader from '../../components/profile/PendingMatchCard/components/ComplimentHeader';
import ComplimentSection from './components/Compliment';
import { EVENT_NAME } from '@api/utils';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { Props } from './types';
import { PurchaseDropOffPayload } from '@api/v1/products/types';
import { QueryKeyGenerator } from '@utils';
import { MatchProfile } from '@api/v3/matches/types';
import { ReactToMatchData } from '@api/v1/matches/types';
import { RenderedCompliment } from './components';
import { SchmoozedYouSheet } from '../MatchRec/components';
import { ScrollView } from 'react-native-gesture-handler';
import { SectionType } from '@api/v1';
import { StackActions } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { TwoXMemeMatchQueryData } from '@hooks/matchData/useTwoXMemePendingMatches';
import { colors } from '@foundation';
import { getDedupedPendingMatches } from '../MatchRec/MatchRecScreen';
import remoteConfig from '@react-native-firebase/remote-config';
import styles from './styles';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ComplimentScreen = ({ navigation, route }: Props) => {
  const scrollRef = useRef<ScrollView>(null);
  const { mutateAsync: mutateWidgetEvents } = useWidgetEventsMutation({});
  const complementSentRef = useRef(false);
  const {
    index,
    section: selectedSection,
    memes,
    startTime,
    profileID,
    userProfile,
    undoProfile,
    aiSearchProfile,
    fromAICompliment,
    sourceName,
  } = route.params;
  const { data: availableItems } = useFetchAvailableItems();
  const successSheetRef = useRef<BottomSheetRef>(null);
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [sentMatchInfo, setSentMatchInfo] = useState<MatchProfile | null>(null);
  const [complimentedField, setComplimentedField] = useState<string>('NA');
  const { setMatchFeedbackNudge } = useMatchFeedbackNudge();
  const [isSuccess, setIsSuccess] = useState(false);
  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';

  const complimentScreenStartTime = useRef<number>(Date.now());
  const { data: isOffersFlowEnabled } = useFetchInitData({
    select: (data) => data.isOffersFlowEnabled,
  });

  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.ExhaustionFlowCompliment,
  });
  const hasOffers = useMemo(() => {
    const flowDetails =
      products?.data?.flowDetails?.[ProductFlow.ExhaustionFlowCompliment] ?? [];
    return flowDetails.length > 0;
  }, [products?.data?.flowDetails]);

  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const { data: matchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });

  const localMatch = useMemo(() => {
    if (undoProfile) {
      return undoProfile;
    } else if (aiSearchProfile) {
      return aiSearchProfile;
    } else if (userProfile) {
      return userProfile;
    } else if (profileID) {
      const twoXMemePendingMatchs =
        queryClient.getQueryData<TwoXMemeMatchQueryData>(
          QueryKeyGenerator.TwoXMemePendingMatches()
        );
      const list = twoXMemePendingMatchs?.pendingMatchList ?? [];
      const selectedProfile = list.find((user) => {
        return user?.otherUserProfile?.userId === profileID;
      });
      return selectedProfile;
    } else if (matchList && matchList.length > 0) {
      return matchList[0];
    }
    return null;
  }, [
    undoProfile,
    aiSearchProfile,
    matchList,
    userProfile,
    profileID,
    queryClient,
  ]);
  const activeMatch = localMatch || sentMatchInfo;

  const isOpenPurchaseScreen = useRef(false);
  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
  const callPurchaseDropOffAPI = useCallback(() => {
    const time_spent_ms = Math.floor(
      Math.max(
        Date.now() - complimentScreenStartTime.current - totalBackgroundTime,
        0
      ) / 1000
    );
    const other_user_id = localMatch?.otherUserProfile.userId;
    const dropOffPayload: PurchaseDropOffPayload = {
      drop_off_type: 4,
      flow_name: null,
      product_details: {
        base_plan_identifier: null,
        is_offer: null,
        offer_identifier: null,
        price: null,
        product_group_type: 'COMPLIMENT',
        product_sku_id: null,
        product_type: null,
        validity_type: null,
      },
      screen_name: null,
      source_name: sourceName || 'Profilerec Compliments',
      time_spent_ms,
    };
    if (other_user_id) dropOffPayload.other_user_id = other_user_id;
    markPurchaseDropoff({ payload: dropOffPayload });
  }, [
    localMatch?.otherUserProfile.userId,
    markPurchaseDropoff,
    sourceName,
    totalBackgroundTime,
  ]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!isOpenPurchaseScreen.current) {
        callPurchaseDropOffAPI();
      }
      if (e.data.action.type === 'GO_BACK') {
        route.params?.onClose?.();
      }
      if (complementSentRef.current === false) {
        mutateWidgetEvents({ eventName: EVENT_NAME.COMPLIMENT_TYPED_DROPOFF });
      }
    });
    return unsubscribe;
  }, [callPurchaseDropOffAPI, mutateWidgetEvents, navigation, route.params]);

  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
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

  const showToast = ({ title }: { title: string }) => {
    Toast.show({
      topOffset: top * 2,
      type: 'infoToast',
      props: {
        text1: title,
        bgColor: colors.common.black,
        text1Color: colors.common.white,
        text1Style: {
          fontSize: 10,
        },
      },
    });
  };

  const undoFrom = route.params.undoFrom ?? 'meme-swipe';
  const updateUndoProfile = useCallback(() => {
    queryClient.setQueryData(
      QueryKeyGenerator.UndoSnoozeProfiles(),
      (oldData) => {
        if (!oldData) return oldData;
        const isShortcut = userProfile !== undefined || undoFrom === 'shortcut';
        const isAiSearch =
          userProfile !== undefined || undoFrom === 'global-ai-search';
        if (isShortcut) {
          return { ...oldData, shortcut: undefined };
        } else if (isAiSearch) {
          return { ...oldData, aiSearch: undefined };
        } else {
          return { ...oldData, pendingMatch: undefined };
        }
      }
    );
  }, [queryClient, undoFrom, userProfile]);

  const { mutate, isLoading } = useReactToMatchMutation({
    onSuccess: (data) => {
      complementSentRef.current = true;
      setIsSuccess(true);
      Keyboard.dismiss();
      const complimentsLeft = data?.itemsAvailable?.compliment ?? 0;
      const undoLeft = data?.itemsAvailable?.undoSnooze ?? 0;
      updateFreeComplimentState();
      updateUndoProfile();
      logComplementEvents(EventEnum.RizzCenter, 'Complement sent', {
        complimented_field: complimentedField,
      });
      if (sentMatchInfo) {
        setMatchFeedbackNudge({
          name: sentMatchInfo.otherUserProfile.firstName,
          photoUrl: sentMatchInfo.otherUserProfile.userMedia[0]?.photoUrl ?? '',
          userId: sentMatchInfo.otherUserProfile.userId,
          itsSchmooze: true,
        });
      }
      Keyboard.dismiss();
      successSheetRef.current?.present();
      // setTimeout(() => {
      //   Keyboard.dismiss();
      // }, 300);

      const count =
        primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ?? 0;
      const isShortcut = userProfile !== undefined || undoFrom === 'shortcut';
      if (!isShortcut && count > 2) {
        setTimeout(() => {
          primitiveStorage.delete(MetaInfoStorageKeys.MatchRecData);
          primitiveStorage.delete(MetaInfoStorageKeys.MatchRecTimestamp);
          successSheetRef.current?.dismiss();
          setTimeout(() => {
            if (aiSearchProfile) {
              navigation.goBack();
              navigation.goBack();
            } else {
              navigation.dispatch(StackActions.popToTop());
            }
          }, 100);
        }, 2500);
      }

      setTimeout(() => {
        showToast({ title: `${complimentsLeft} Compliments left` });
        if (isOffersFlowEnabled && complimentsLeft === 0 && hasOffers) {
          isOpenPurchaseScreen.current = true;
          navigation.navigate('Monetization', {
            screen: 'ExhaustionOffers',
            params: {
              groupType: 'COMPLIMENT',
              flow: 'EXHAUSTION',
              source: 'Compliment Exhaustion',
              otherUserId: sentMatchInfo?.otherUserProfile?.userId,
            },
          });
        }
      }, 1500);
      if (undoProfile) {
        setTimeout(() => {
          showToast({ title: `${undoLeft} Undo snooze left` });
        }, 100);
      }
    },
  });

  const { mutate: initMutate } = useInitDataMutation();
  const { data: userDetails } = useUserDetailsQuery({});
  const { data: config } = useFetchInitData();
  const updateFreeComplimentState = () => {
    if (config?.userAppConfig?.isFreeComplimentAvailable) {
      initMutate({
        isFreeComplimentAvailable: false,
        freeComplimentExpiryTime: 0,
      });
    }
  };

  const { data: localComplimentData } = useLocalComplimentData();
  const normalizedWordSimilarity = (str1: string, str2: string): number => {
    const normalize = (str: string) =>
      str
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .trim();

    const normalized1 = normalize(str1);
    const normalized2 = normalize(str2);

    if (normalized1 === normalized2) return 1.0;

    const words1 = normalized1.split(/\s+/).filter((word) => word.length > 0);
    const words2 = normalized2.split(/\s+/).filter((word) => word.length > 0);

    if (words1.length === 0 && words2.length === 0) return 1.0;
    if (words1.length === 0 || words2.length === 0) return 0.0;

    // Calculate word-level Jaccard similarity
    const set1 = new Set(words1);
    const set2 = new Set(words2);
    const intersection = new Set([...set1].filter((word) => set2.has(word)));
    const union = new Set([...set1, ...set2]);

    return Math.round((intersection.size / union.size) * 100) / 100;
  };

  const hasCaption = useMemo(() => {
    return (
      localMatch?.otherUserProfile?.userMedia?.some(
        (item) => !!item.caption?.trim()
      ) ?? false
    );
  }, [localMatch?.otherUserProfile?.userMedia]);

  const eligible_for_ai_compliment = useMemo(
    () => config?.isAiComplimentEnabled ?? false,
    [config?.isAiComplimentEnabled]
  );

  const povList = useMemo(() => {
    const povArray = localMatch?.matchCompatibility?.pov ?? [];
    return povArray.filter((item) => item.cardType === 'schmooze_predicts');
  }, [localMatch?.matchCompatibility?.pov]);

  const setInitialData = useCallback(() => {
    const sectionsMap = new Map<SectionType, ComplimentItemData>();
    const localData = queryClient.getQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData()
    );
    if (!localMatch || !localData) return sectionsMap;
    const getCompliment = (section: SectionType) => {
      const complimentDraft =
        localData.complimentableSections.get(section)?.complimentDraft ?? '';
      return complimentDraft;
    };
    const selectedSection = route.params.section;

    if (localMatch.otherUserProfile.userMedia.length > 0) {
      sectionsMap.set('PHOTO_DUMP', {
        complimentDraft: getCompliment('PHOTO_DUMP'),
        id: 'PHOTO_DUMP',
        isSelected: selectedSection === 'PHOTO_DUMP',
        title: 'Photos',
      });
    }
    if (localMatch.otherUserProfile.userBio) {
      sectionsMap.set('BIO', {
        complimentDraft: getCompliment('BIO'),
        id: 'BIO',
        isSelected: selectedSection === 'BIO',
        title: 'Bio',
      });
    }
    if (povList.length > 0) {
      sectionsMap.set('POV_MEMES', {
        complimentDraft: getCompliment('POV_MEMES'),
        id: 'POV_MEMES',
        isSelected: selectedSection === 'POV_MEMES',
        title: 'Compatible memes',
      });
    }

    if (localMatch.otherUserProfile.bioPromptResponses.length > 0) {
      sectionsMap.set('PROMPTS', {
        complimentDraft: getCompliment('PROMPTS'),
        id: 'PROMPTS',
        isSelected: selectedSection === 'PROMPTS',
        title: 'Prompts',
      });
    }

    if ((localMatch.otherUserProfile?.userInterests?.length ?? 0) > 0) {
      sectionsMap.set('USER_INTERESTS', {
        complimentDraft: getCompliment('USER_INTERESTS'),
        id: 'USER_INTERESTS',
        isSelected: selectedSection === 'USER_INTERESTS',
        title: 'Interests',
      });
    }

    if (localMatch.otherUserProfile.userMemeInsights.length > 0) {
      sectionsMap.set('USER_MEME_INSIGHTS', {
        complimentDraft: getCompliment('USER_MEME_INSIGHTS'),
        id: 'USER_MEME_INSIGHTS',
        isSelected: selectedSection === 'USER_MEME_INSIGHTS',
        title: 'My personality',
      });
    }

    if (
      localMatch.otherUserProfile.ugcUserData.profileUgcMemes.items.length > 0
    ) {
      sectionsMap.set('UGC_MEMES', {
        complimentDraft: getCompliment('UGC_MEMES'),
        id: 'UGC_MEMES',
        isSelected: selectedSection === 'UGC_MEMES',
        title: 'My Memes',
      });
    }

    if (localMatch.otherUserProfile.watchlist.length > 0) {
      sectionsMap.set('WATCHLIST', {
        complimentDraft: getCompliment('WATCHLIST'),
        id: 'WATCHLIST',
        isSelected: selectedSection === 'WATCHLIST',
        title: 'Bingelist',
      });
    }

    if (localMatch.otherUserProfile.artists.length > 0) {
      sectionsMap.set('ARTISTS', {
        complimentDraft: getCompliment('ARTISTS'),
        id: 'ARTISTS',
        isSelected: selectedSection === 'ARTISTS',
        title: 'Playlist',
      });
    }

    queryClient.setQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData(),
      (prev: LocalComplimentData) => {
        return {
          ...prev,
          complimentableSections: sectionsMap,
          currentCompliment: sectionsMap.get(
            route.params.section
          ) as ComplimentItemData,
          meta: {
            ...prev.meta,
            firstName: localMatch.otherUserProfile.firstName,
          },
        };
      }
    );
  }, [localMatch, povList.length, queryClient, route.params.section]);

  const commonMixPanelProperties = useMemo(() => {
    const profileData = localMatch?.otherUserProfile;
    if (!profileData) return {};
    return {
      popular_profile_nudge_shown: route.params.nudgePrompted ?? false,
      availableItems: availableItems?.itemsAvailable?.compliment ?? 0,
      myUserId: userDetails?.userId ?? -1,
      myGender: userDetails?.gender ?? '',
      otherUserId: profileData.userId ?? -1,
      otherUserGender: profileData?.gender ?? '',
      profile_completion: profileData.profileCompletionPercentage,
      profile_verified: profileData.isProfileVerified,
      photo_count: profileData.userMedia?.length ?? 0,
      prompt_count: profileData.bioPromptResponses?.length ?? 0,
      profile_likeness: profileData.likeabilityPercentage ?? 0,
      reactions_on_profile: profileData.matchActionOnUserCount ?? 0,
      is_popular_profile:
        profileData?.popularProfileMeta?.isPopularProfile ?? false,
      from_shortcut: userProfile !== undefined,
      //
      has_compliment_balance:
        (availableItems?.itemsAvailable?.compliment ?? 0) > 0,
      has_supervibe_balance:
        (availableItems?.itemsAvailable?.superlike ?? 0) > 0,
      caption_added: hasCaption ? 'yes' : 'no',
    };
  }, [
    availableItems?.itemsAvailable?.compliment,
    availableItems?.itemsAvailable?.superlike,
    hasCaption,
    localMatch?.otherUserProfile,
    route.params.nudgePrompted,
    userDetails?.gender,
    userDetails?.userId,
    userProfile,
  ]);

  const logComplementEvents = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      const time_spent =
        startTime > 0
          ? Math.floor(
              Math.max(Date.now() - startTime - totalBackgroundTime, 0) / 1000
            )
          : 0;
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          ...commonMixPanelProperties,
          ...(properties ?? {}),
          time_spent,
          compliment_balance: availableItems?.itemsAvailable?.compliment ?? 0,
          has_compliment_balance:
            (availableItems?.itemsAvailable?.compliment ?? 0) > 0,
          screen_ab_exp_variant: userType,
          screen_ab_exp_name: 'ai_compliment_variant',
          screen_ab_platform: 'Firebase',
          eligible_for_ai_compliment,
        },
      });
    },
    [
      availableItems?.itemsAvailable?.compliment,
      commonMixPanelProperties,
      eligible_for_ai_compliment,
      startTime,
      totalBackgroundTime,
      userType,
    ]
  );

  const onPressSwipeMemes = () => {
    primitiveStorage.delete(MetaInfoStorageKeys.MatchRecData);
    primitiveStorage.delete(MetaInfoStorageKeys.MatchRecTimestamp);
    if (aiSearchProfile) {
      successSheetRef.current?.dismiss();
      navigation.goBack();
      navigation.goBack();
    } else {
      navigation.dispatch(StackActions.popToTop());
    }
  };

  const reactToMatch = useCallback(
    (compliment: Compliment) => {
      const localData = queryClient.getQueryData<LocalComplimentData>(
        QueryKeyGenerator.LocalComplimentData()
      );
      if (!localMatch) return;
      const aiMessage = localData?.currentCompliment.aiCompliment ?? '';
      const option_index = localData?.currentCompliment.option_index;
      const item_index = localData?.currentCompliment.item_index;
      const is_edited =
        aiMessage.length > 0 && aiMessage !== compliment.message;
      logComplementEvents(EventEnum.RizzCenter, 'Send button clicked', {
        complimented_field: compliment.section,
        is_edited: is_edited,
        ai_compliment: aiMessage,
        option_index,
        item_index,
      });
      if (availableItems && availableItems.itemsAvailable.compliment < 1) {
        logComplementEvents(
          EventEnum.RizzCenter,
          'Rizz Purchase Screen Appeared V2',
          {
            screen_ab_exp_variant: userType,
            screen_ab_exp_name: 'ai_compliment_variant',
            screen_ab_platform: 'Firebase',
            eligible_for_ai_compliment: eligible_for_ai_compliment,
          }
        );
        isOpenPurchaseScreen.current = true;
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'COMPLIMENT',
            isSwipeable: false,
            source: sourceName,
            forAiCompliment:
              activeMatch?.otherUserProfile?.gender === 'Female' &&
              userDetails?.gender === 'Male',
            otherUserId: activeMatch?.otherUserProfile?.userId ?? -1,
          },
        });
      } else {
        if (compliment.message.length > 0) {
          const compliments: Compliment[] = [];
          if (aiMessage.length > 0) {
            compliment.aiMessage = aiMessage;
            const similarity = normalizedWordSimilarity(
              compliment.message,
              aiMessage
            );
            compliment.aiMessageSimilarityScore = similarity;
          }
          if (
            compliment.section === 'WATCHLIST' &&
            compliment.meta?.watchlist
          ) {
            const { ...rest } = compliment.meta.watchlist;
            compliment.meta.watchlist = rest;
          }
          compliments.push(compliment);
          Keyboard.dismiss();

          const rawTimeSpent = startTime > 0 ? Date.now() - startTime : 0;
          const timeSpent = Math.max(rawTimeSpent - totalBackgroundTime, 0);

          const nudgePrompted = route.params.nudgePrompted ?? false;
          const complimentedFromPopularNudge =
            route.params.flow === 'popular-nudge';

          const complimentPayload: ReactToMatchData = {
            status: 'compliment',
            matchReaction: 'compliment',
            complimentBuyDropOffNudgeMeta: {
              nudgeShown: localData?.meta?.nudgeShown ?? false,
            },
            extendedFeature: undoProfile ? 1 : undefined,
            screenType:
              userProfile !== undefined || undoFrom === 'shortcut'
                ? 'SHORTCUT'
                : 'PENDING_MATCH',
            screenTimeMs: timeSpent,
            popularProfileNudgeMeta: {
              nudgedFor: complimentedFromPopularNudge ? 'COMPLIMENT' : 'NA',
              userAction: nudgePrompted
                ? complimentedFromPopularNudge
                  ? 'REACTED'
                  : 'SKIPPED'
                : 'NA',
              nudgePrompted,
            },
            userActions: {
              compliments,
            },
          };

          setSentMatchInfo(localMatch);
          setComplimentedField(
            localData?.currentCompliment?.complimentData?.section ??
              localData?.currentCompliment?.id ??
              'NA'
          );

          mutate({
            matchId: localMatch.otherUserProfile.userId ?? -1,
            payload: complimentPayload,
            isVerified: localMatch.otherUserProfile.isProfileVerified ?? false,
          });
          const count =
            primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ?? 0;
          primitiveStorage.set(MetaInfoStorageKeys.MatchRecCount, count + 1);
          console.log('====>>>>>4444', count);
        }
      }
    },
    [
      activeMatch?.otherUserProfile?.gender,
      activeMatch?.otherUserProfile?.userId,
      availableItems,
      eligible_for_ai_compliment,
      localMatch,
      logComplementEvents,
      mutate,
      navigation,
      queryClient,
      route.params.flow,
      route.params.nudgePrompted,
      sourceName,
      startTime,
      totalBackgroundTime,
      undoFrom,
      undoProfile,
      userDetails?.gender,
      userProfile,
      userType,
    ]
  );

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onTap0Count = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (availableItems && availableItems.itemsAvailable.compliment < 1) {
      logComplementEvents(EventEnum.MatchRecCard, 'compliments tab', {
        section: 'Balance',
        screen_ab_exp_variant: userType,
        screen_ab_exp_name: 'ai_compliment_variant',
        screen_ab_platform: 'Firebase',
        eligible_for_ai_compliment: eligible_for_ai_compliment,
        caption_added: hasCaption ? 'yes' : 'no',
      });
      isOpenPurchaseScreen.current = true;
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'COMPLIMENT',
          isSwipeable: false,
          source: sourceName,
          forAiCompliment:
            localMatch?.otherUserProfile?.gender === 'Female' &&
            userDetails?.gender === 'Male',
          otherUserId: localMatch?.otherUserProfile.userId,
        },
      });
    }
  };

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
      (p) => p.otherUserProfile.userId === userProfile?.otherUserProfile?.userId
    );
    setShortcutProfileIndex(liveIndex >= 0 ? liveIndex : null);
  }, [
    queryClient,
    shortcutProfileIndex,
    userProfile?.otherUserProfile?.userId,
  ]);

  useEffect(() => {
    if (userProfile === undefined) return;
    findShortcutProfileIndex();
  }, [findShortcutProfileIndex, userProfile]);

  const navigateBack = useCallback(() => {
    navigation.dispatch(StackActions.pop());
  }, [navigation]);

  const navigateToShortcutNextProfile = useCallback(() => {
    if (callNextProfileAction.current) return;
    callNextProfileAction.current = true;
    const profilesList = queryClient.getQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches()
    );
    const filterList = getDedupedPendingMatches(profilesList);
    if (filterList.length === 0) {
      return navigateBack();
    }
    const liveIndex = filterList.findIndex(
      (p) => p.otherUserProfile.userId === userProfile?.otherUserProfile?.userId
    );
    let nextIndex: number = 0;
    if (liveIndex >= 0) {
      nextIndex = liveIndex + 1;
    } else if (shortcutProfileIndex !== null) {
      nextIndex = shortcutProfileIndex;
    }
    if (nextIndex >= filterList.length) {
      nextIndex = 0;
    }
    // If we are still at the same profile, something is wrong or list is too small
    const nextMatch = filterList[nextIndex];
    if (
      !nextMatch ||
      nextMatch.otherUserProfile.userId ===
        userProfile?.otherUserProfile?.userId
    ) {
      return navigateBack();
    }
    const isSchmooze = nextMatch.matchDetails.otherUserStatus ?? false;
    successSheetRef.current?.dismiss();
    navigateBack();
    // setTimeout(() => {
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
    // }, 100);
  }, [
    navigateBack,
    navigation,
    queryClient,
    shortcutProfileIndex,
    userProfile?.otherUserProfile?.userId,
  ]);

  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;
  const onPressCompliment = useCallback(
    (message: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      if (undoProfile && totalUndosLeft < 1) {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'UNDO_SNOOZE',
            isSwipeable: false,
            source: undoFrom === 'shortcut' ? 'Shortcut screen' : 'Meme Card',
          },
        });
        return;
      }
      if (
        !localComplimentData ||
        !localComplimentData.currentCompliment.complimentData
      ) {
        return;
      }
      reactToMatch({
        ...localComplimentData.currentCompliment.complimentData,
        message: message.replaceAll('\n', ' '),
      });
    },
    [
      localComplimentData,
      navigation,
      reactToMatch,
      totalUndosLeft,
      undoFrom,
      undoProfile,
    ]
  );

  useEffect(() => {
    setInitialData();
  }, [setInitialData]);

  if (!activeMatch) {
    return null;
  }

  return (
    <ScreenFrame
      colors={[colors.common.white, colors.common.white]}
      shouldCloseKeyboard={false}
    >
      <View style={styles.wrapper}>
        <ComplimentHeader
          captionAdded={hasCaption}
          navigateToPrevScreen={navigateToPrevScreen}
          eligibleForAiCompliment={
            activeMatch?.otherUserProfile?.gender === 'Female' &&
            userDetails?.gender === 'Male'
          }
          onTap0Count={onTap0Count}
        />
        <KeyboardAdjustableFrame keyboardGap={8}>
          <ScrollView
            ref={scrollRef}
            automaticallyAdjustContentInsets
            bounces={false}
            keyboardShouldPersistTaps={'always'}
            contentContainerStyle={{
              flexGrow: 1,
              flex: 1,
            }}
          >
            <RenderedCompliment
              aiSearchProfile={aiSearchProfile}
              profileID={profileID}
              undoProfile={undoProfile}
              userProfile={userProfile}
              initialParams={{
                index,
                section: selectedSection,
                memes,
              }}
            />
          </ScrollView>
          <View style={[styles.inputContainer, { paddingBottom: bottom }]}>
            <ComplimentSection
              fromAICompliment={fromAICompliment}
              isLoading={isLoading || isSuccess}
              matchUserId={activeMatch?.otherUserProfile?.userId || -1}
              showAICompliment={eligible_for_ai_compliment}
              onPressSend={onPressCompliment}
            />
          </View>
        </KeyboardAdjustableFrame>
      </View>
      <BottomSheet
        ref={successSheetRef}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
      >
        <SchmoozedYouSheet
          action="compliment"
          forShortcut={userProfile !== undefined}
          name={activeMatch?.otherUserProfile?.firstName || ''}
          showClose={userProfile !== undefined}
          userId={activeMatch?.otherUserProfile?.userId || -1}
          navigateToShortcutNextProfile={
            userProfile ? navigateToShortcutNextProfile : undefined
          }
          navigateToSwipeMemes={
            (primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ??
              0) <= 2
              ? onPressSwipeMemes
              : undefined
          }
          openEditProfile={() => {
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
              params: { incognitoStatus: false, openFrom: undefined },
            });
          }}
          photoUrl={
            activeMatch?.otherUserProfile?.userMedia?.[0]?.photoUrl || ''
          }
          onClose={
            userProfile !== undefined
              ? navigateToShortcutNextProfile
              : () => successSheetRef.current?.dismiss()
          }
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default ComplimentScreen;
