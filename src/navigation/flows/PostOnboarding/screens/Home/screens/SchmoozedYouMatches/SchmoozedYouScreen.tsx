import {
  BottomSheet,
  BottomSheetRef,
  FilterIcon,
  HeartIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
  Triangle,
  UndoIcon,
} from '@components';
import {
  ComplimentSection,
  EmptyDatingGoals,
  EmptyFilterData,
  EmptyHometown,
  EmptyReligiousBelief,
  FilterList,
  IncognitoModeOffNudgeCard,
  MatchItem,
  MatchLoadingFallback,
  MoreMatchesSheet,
  NoSchmoozedYouMatchesLayer,
  PauseModeContent,
} from './components';
import { IncognitoModalProvider } from './providers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  SectionList,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { PokedYou, ToPoke } from './components/PokeSection';
import React, {
  JSX,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  SchmoozedYouCacheData,
  SchmoozedYouFilterFieldFlags,
  SchmoozedYouMatchesV2QueryData,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSyBucketData,
  useGetProfileFullData,
  useInitDataMutation,
  useMatchFeedbackNudge,
  useSchmoozedYouCache,
  useSchmoozedYouMatchesV2,
  useSchmoozedYouRefetch,
  useShouldShowMatchFeedback,
  useToPokeProfiles,
  useUndoProfileQuery,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useViewProfileMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useCalculateSyGrid, useSchmoozedYouTabVisit } from './hooks';
import FastImage from '@d11/react-native-fast-image';
import { HeaderProfileButton } from '../../components';
import { HometownSheet } from '../../../UserProfile/screens/UserProfileEdit/components/Fields/Hometown/components';
import { LinearGradient } from 'expo-linear-gradient';
import { MatchProfile } from '@api/v3/matches/types';
import { useQueryClient } from '@providers';
import { useIsFocused } from '@react-navigation/native';
import { QueryKeyGenerator } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { MatchRecFeedbackSheet } from '../../../MatchFeedback/components';
import styles from './styles';
import type { Props } from './types';
import { FilterWhiteIcon } from '@components/oasis/Icon/Filter/FilterIcon';
const UndoYourSnoozeModal = lazy(() =>
  import('../../../MatchRec/components').then((module) => ({
    default: module.UndoYourSnoozeModal,
  }))
);
const IncognitoOffModal = lazy(() =>
  import('@navigation/flows/PostOnboarding/components').then((module) => ({
    default: module.IncognitoOffModal,
  }))
);

const NUM_COLS = 2;
const SchmoozedYouScreen = ({ navigation }: Props) => {
  const [showSearchNudge, setShowSearchNudge] = useState(false);
  useEffect(() => {
    const searchKey = primitiveStorage.getString(
      MetaInfoStorageKeys.SchmoozeYouSearchKey
    );
    if (!searchKey) {
      setShowSearchNudge(true);
    }
  }, []);
  const { data: pokeProfilesData } = useToPokeProfiles();
  const { data: initData } = useFetchInitData();
  const { mutate: initMutate } = useInitDataMutation();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  const sectionListRef = useRef<SectionList>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]), zIndex: 1 };
  const moreMatchesSheetRef = useRef<BottomSheetRef>(null);
  const setOneTimeRef = useRef(false);
  const [selectedChip, setSelectedChip] = useState<string>('');
  const queryClient = useQueryClient();
  const { toggleFilter, paginateBucket } = useFetchSyBucketData();
  const paginatingBucketsRef = useRef<Set<number>>(new Set());
  const { isRefetching, data, refetch } = useSchmoozedYouMatchesV2();
  const { data: fullViewData } = useGetProfileFullData();

  // setup for automatic refetch based on refetchAfterSecs from API response
  useSchmoozedYouRefetch({
    refetchAfterSecs: data?.refetchAfterSecs,
    appShouldHardRefresh: data?.appShouldHardRefresh,
    refetch,
    isEnabled: true,
  });

  console.log('fullViewData', fullViewData);
  const isTapExploreNow = useRef(false);
  const { data: syCacheData } = useSchmoozedYouCache({
    select: (data) => ({
      recentMatches: data.recentMatches,
      profileVisitSet: data.profileVisitSet,
      hasUserDismissedReactionNudge: data.hasUserDismissedReactionNudge,
    }),
  });

  const isGoingToReactToMatchRef = useRef(false);

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  //Match Feedback logic start
  const whatDidYouLikeSheetRef = useRef<BottomSheetRef>(null);
  const shownUserIdsRef = useRef<Set<number>>(new Set());
  const { matchFeedbackNudgeData, updateRemainingCount, setShownModalUserId } =
    useMatchFeedbackNudge();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const { mutate: viewProfileMutate } = useViewProfileMutation({
    onSettled: () => updateRemainingCount(),
  });
  const { refetch: checkMatch } = useShouldShowMatchFeedback({
    otherUserId: selectedUserId,
  });

  const onPressHelpUsKnowType = async () => {
    whatDidYouLikeSheetRef.current?.dismiss();
    const currentId = matchFeedbackNudgeData?.profile?.userId ?? selectedUserId;
    if (currentId) {
      setTimeout(() => {
        navigation.navigate('MatchFeedback', {
          from: 'SY',
          userId: currentId,
        });
      }, 100);
    }
  };

  const checkShouldShowModal = useCallback(async () => {
    const response = await checkMatch();
    if (response.data && selectedUserId) {
      shownUserIdsRef.current.add(selectedUserId);
      whatDidYouLikeSheetRef.current?.present();
      setShownModalUserId();
      viewProfileMutate({
        payload: {
          flow_name: 'MATCH_FEEDBACK_VIEW',
          other_user_ids: [selectedUserId],
        },
      });
    } else {
      setSelectedUserId(null);
    }
  }, [checkMatch, selectedUserId, setShownModalUserId, viewProfileMutate]);

  useEffect(() => {
    if (selectedUserId && !shownUserIdsRef.current.has(selectedUserId)) {
      checkShouldShowModal();
    }
  }, [checkShouldShowModal, selectedUserId]);

  useEffect(() => {
    const currentId = matchFeedbackNudgeData?.profile?.userId;
    const shownModalUserId = matchFeedbackNudgeData?.shownModalUserId;
    if (
      currentId &&
      !shownUserIdsRef.current.has(currentId) &&
      (shownModalUserId === undefined || currentId !== shownModalUserId)
    ) {
      setSelectedUserId(currentId);
    }
  }, [matchFeedbackNudgeData]);
  // Feedback logic end

  // Pagination logic - check when user returns from reacting to a match
  const isFocused = useIsFocused();
  const previousFocusRef = useRef(isFocused);

  useEffect(() => {
    // Check if screen just came into focus (user returned from ReactToMatch)
    if (
      isFocused &&
      !previousFocusRef.current &&
      isGoingToReactToMatchRef.current
    ) {
      // User has returned after reacting to a match
      isGoingToReactToMatchRef.current = false;
    }
    previousFocusRef.current = isFocused;
  }, [isFocused]);

  // Initial pagination check when data loads or userHasUnlimitedLikes changes
  // useEffect(() => {
  //   if (data?.bucketedSyMatches && isFocused) {
  //     console.log(
  //       '[Pagination] Initial check triggered, userHasUnlimitedLikes:',
  //       data.userHasUnlimitedLikes
  //     );
  //     checkAndTriggerPagination();
  //   }
  // }, [
  //   data?.bucketedSyMatches,
  //   data?.userHasUnlimitedLikes,
  //   isFocused,
  //   checkAndTriggerPagination,
  // ]);

  // Clear pagination flags when data changes (new data has arrived)
  useEffect(() => {
    if (data?.bucketedSyMatches) {
      paginatingBucketsRef.current.clear();
    }
  }, [data?.bucketedSyMatches]);

  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      onUpdateHometown();
      updateQueryData();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save hometown. Please try again later.',
        type: 'warningToast',
      });
    },
  });
  const onSaveHomeTown = async (label: string) => {
    mutateAsync({ hometown: label });
  };
  const updateQueryData = () => {
    queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField(),
      (prev: SchmoozedYouFilterFieldFlags) => {
        return {
          ...prev,
          isHometownUpdated: true,
        };
      }
    );
  };
  // useEffect(() => {
  //   if (
  //     !isGoingToReactToMatchRef.current &&
  //     primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) !== 'All'
  //   ) {
  //     primitiveStorage.set(MetaInfoStorageKeys.SYFilter, 'all');
  //     primitiveStorage.set(MetaInfoStorageKeys.SYRefetchCondition, 'refetch');
  //     setSelectedChip('All');
  //     queryClient.invalidateQueries({
  //       queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
  //       exact: true,
  //     });
  //   }
  // }, [navigation, queryClient]);

  const {
    sections: syGrid,

    calculateNextNMatches,
  } = useCalculateSyGrid();

  const [incognitoOffModal, setIncognitoOffModal] = useState(false);

  const { data: user } = useUserDetailsQuery();
  const fieldFillStatus =
    queryClient.getQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField()
    );

  const isUpdatedField = useMemo(
    () => ({
      only_with_hometown: fieldFillStatus?.isHometownUpdated ?? false,
      only_with_dating_intentions:
        fieldFillStatus?.isDatingIntentionsUpdated ?? false,
      only_with_religious_belief:
        fieldFillStatus?.isReligiousBeliefUpdated ?? false,
    }),
    [
      fieldFillStatus?.isHometownUpdated,
      fieldFillStatus?.isDatingIntentionsUpdated,
      fieldFillStatus?.isReligiousBeliefUpdated,
    ]
  );

  const hasMatches = useMemo(() => {
    if (!syGrid) return false;

    const hasMatchesInGrid = syGrid?.some((section) => section.data.length > 0);
    const hasMatches =
      (data?.filterConfig?.filters?.find((filter) => filter.key === 'all')
        ?.count ?? 0) > 0;
    const showEmptyState = isUpdatedField[selectedChip] ?? false;
    if (
      !hasMatchesInGrid &&
      hasMatches &&
      !showEmptyState &&
      !isTapExploreNow.current
    ) {
      setSelectedChip('all');
      toggleFilter('all');
    }
    return hasMatches;
  }, [
    data?.filterConfig?.filters,
    isUpdatedField,
    selectedChip,
    syGrid,
    toggleFilter,
  ]);

  useEffect(() => {
    if (
      hasMatches &&
      (fieldFillStatus?.isHometownChange ||
        fieldFillStatus?.isDatingIntentionsChange ||
        fieldFillStatus?.isReligiousBeliefChange)
    ) {
      queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
        QueryKeyGenerator.SchmoozedYouFilterField(),
        (prev: SchmoozedYouFilterFieldFlags) => {
          return {
            ...prev,
            isHometownChange: false,
            isDatingIntentionsChange: false,
            isReligiousBeliefChange: false,
          };
        }
      );
      setSelectedChip('all');
      toggleFilter('all');
    }
  }, [
    fieldFillStatus?.isDatingIntentionsChange,
    fieldFillStatus?.isHometownChange,
    fieldFillStatus?.isReligiousBeliefChange,
    hasMatches,
    queryClient,
    toggleFilter,
  ]);

  const allFilterCount = useMemo(() => {
    return (
      data?.filterConfig?.filters?.find((filter) => filter.key === 'all')
        ?.count ?? 0
    );
  }, [data?.filterConfig?.filters]);

  const recentMatches = useMemo(() => {
    if (!syCacheData?.recentMatches) return [];
    return syCacheData.recentMatches;
  }, [syCacheData?.recentMatches]);

  // const showRefreshNudge = useMemo(() => {
  //   const profileVisitSet = syCacheData?.profileVisitSet;
  //   return Boolean(
  //     profileVisitSet &&
  //       totalMatchesCount >= 12 &&
  //       profileVisitSet.size >= 3 &&
  //       !syCacheData?.hasUserDismissedReactionNudge
  //   );
  // }, [
  //   syCacheData?.hasUserDismissedReactionNudge,
  //   syCacheData?.profileVisitSet,
  //   totalMatchesCount,
  // ]);

  // const dismissRefreshNudge = useCallback(() => {
  //   queryClient.setQueryData<SchmoozedYouCacheData>(
  //     QueryKeyGenerator.SchmoozedYouCache(),
  //     (prev) => {
  //       if (!prev) return prev;
  //       return {
  //         ...prev,
  //         hasUserDismissedReactionNudge: true,
  //       };
  //     }
  //   );
  // }, [queryClient]);

  const goToProfileScreen = useCallback(() => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  }, [navigation]);

  const goToFilterScreen = useCallback(() => {
    navigation.navigate('AdvancedFilters');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.SchmoozedYouScreen,
    //   eventName: 'Preferences screen',
    // });
  }, [navigation]);

  const checkIfIsRecentMatch = useCallback(
    (match: MatchProfile) => {
      const isRecentMatch = recentMatches.some(
        (item) => item.otherUserProfile.userId === match.otherUserProfile.userId
      );
      return isRecentMatch;
    },
    [recentMatches]
  );

  const hasSomeLockedMatches = useMemo(() => {
    if (!syGrid) return false;
    return syGrid.some((section) => section.title === 'locked-matches');
  }, [syGrid]);

  const { data: availableItems } = useFetchAvailableItems();
  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;
  const undoInfo = useUndoProfileQuery({});
  const undoProfile = undoInfo?.schmoozedYou;
  const undoVariant = undoInfo?.userVariant;
  const incognitoStatus = useMemo(() => {
    return user?.incognitoStatus ?? false;
  }, [user?.incognitoStatus]);

  const navigateToMatchScreen = useCallback(
    (index: number, item?: MatchProfile) => {
      if (!item || index < 0) return;
      const nextNMatches = calculateNextNMatches(index);
      queryClient.setQueryData<SchmoozedYouCacheData>(
        QueryKeyGenerator.SchmoozedYouCache(),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            isGoingToReactToMatch: true,
            currentSyGrid: new Set([...nextNMatches]),
          };
        }
      );

      const action =
        item.matchUserActions.compliments.length > 0
          ? 'Complimented'
          : item.matchUserActions.isSuperliked
          ? 'Supervibed'
          : item.matchUserActions.pokeNote
          ? 'Poked'
          : 'Liked';
      const isRecentMatch = checkIfIsRecentMatch(item);
      const queryData =
        queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
          QueryKeyGenerator.SchmoozedYouBucketedMatches()
        );
      const mixpanelKey = queryData?.filterConfig.filters.find(
        (filter) =>
          filter.key ===
          primitiveStorage.getString(MetaInfoStorageKeys.SYFilter)
      )?.mixpanelKey;
      const noOfInterests = item?.otherUserProfile?.userInterests?.length ?? 0;
      const myZodiac = user?.sunsign ?? '';
      const u2Zodiac = item?.otherUserProfile?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Match card',
        properties: {
          incognito_mode: incognitoStatus ? 'on' : 'off',
          index_of_match: index,
          screen: 'SchmoozedYou',
          other_user_id: item.otherUserProfile.userId,
          action,
          tag_name: isRecentMatch
            ? 'new_match'
            : item.otherUserProfile.activityStatus ?? undefined,
          profile_verified: item.otherUserProfile.isProfileVerified,
          premium_interaction: item.matchUserActions.isSuperliked
            ? 'superliked'
            : item.matchUserActions.compliments.length > 0
            ? 'complimented'
            : item.matchUserActions.pokeNote
            ? 'poked'
            : undefined,
          expiration_time: item.pokeSuggestionMeta?.fomoTimerRemainingSeconds,
          // prompt_count: item.otherUserProfile.bioPromptResponses.length,
          // photo_count: item.otherUserProfile.userMedia.length,
          // profile_completition:
          //   item.otherUserProfile.profileCompletionPercentage,
          filter: mixpanelKey,
          is_poke_profile: item.matchUserActions.pokeNote ? 'yes' : 'no',
          action_on_match: action,
          used_travel_pass: item.matchDetails.isUsingTravelPass,
          undo_balance: totalUndosLeft,
          undo_ab_exp_variant: undoVariant,
          undo_button_state: undoProfile ? 'enabled' : 'disabled',
          interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
          no_of_interests: noOfInterests,
          user_zodiac: myZodiac || 'not visible',
          other_user_zodiac: u2Zodiac || 'not visible',
          are_zodiacs_same: areZodiacsSame,
          // is_snoozed_profile: !!undoProfile,
        },
      });
      isGoingToReactToMatchRef.current = true;
      navigation.navigate('ReactToMatch', {
        item,
        indexOfMatch: index,
      });
    },
    [
      user?.sunsign,
      incognitoStatus,
      calculateNextNMatches,
      checkIfIsRecentMatch,
      navigation,
      queryClient,
      totalUndosLeft,
      undoProfile,
      undoVariant,
    ]
  );

  const hasCrushMatches = useMemo(() => {
    return false;
  }, []);

  const onPaymentSuccess = useCallback(() => {}, []);

  const onPressSeeWhoLikesYou = useCallback(
    (from: 'locked_profile' | 'more_matches') => {
      console.log(from);
      moreMatchesSheetRef.current?.close();
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'SY_UNLIMITED_LIKES',
          source: 'blurred-locked profiles',
          onPaymentSuccess: onPaymentSuccess,
        },
      });
    },
    [navigation, onPaymentSuccess]
  );

  const onPressMatchItem = useCallback(
    ({
      item,
      index,
      isLocked,
    }: {
      item: MatchProfile;
      index: number;
      isLocked: boolean;
    }) => {
      if (isLocked) {
        const queryData =
          queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
            QueryKeyGenerator.SchmoozedYouBucketedMatches()
          );
        const mixpanelKey = queryData?.filterConfig.filters.find(
          (filter) =>
            filter.key ===
            primitiveStorage.getString(MetaInfoStorageKeys.SYFilter)
        )?.mixpanelKey;
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchesTab,
          eventName: 'Pressed on locked match',
          properties: {
            filter: mixpanelKey,
          },
        });
        onPressSeeWhoLikesYou('locked_profile');
        return;
      }
      navigateToMatchScreen(index, item);
    },
    [navigateToMatchScreen, onPressSeeWhoLikesYou, queryClient]
  );

  const renderSection = useCallback(
    ({ section, index }) => {
      const items: JSX.Element[] = [];
      if (section.bucketName === 'POKE') {
        return null;
      } else if (section.bucketName === 'COMPLIMENTED') {
        return null;
      } else {
        if (index % NUM_COLS !== 0) return null;
        const sectionStartIndex = section.startIndex || 0; // Precomputed start index of the section
        for (let i = index; i < NUM_COLS + index; i++) {
          if (i >= section.data.length) break;
          const flattenedIndex = sectionStartIndex + i;
          const isLocked = section.title === 'locked-matches';
          items.push(
            <Pressable
              onPress={() =>
                onPressMatchItem({
                  item: section.data[i],
                  index: flattenedIndex,
                  isLocked,
                })
              }
            >
              <MatchItem
                flattenedIndex={flattenedIndex}
                isLocked={isLocked}
                isRecentMatch={checkIfIsRecentMatch(section.data[i])}
                item={section.data[i]}
                rowIndex={Math.floor(flattenedIndex / NUM_COLS)}
              />
            </Pressable>
          );
        }
      }
      return <View style={styles.sectionContainer}>{items}</View>;
    },
    [checkIfIsRecentMatch, onPressMatchItem]
  );

  const renderSectionHeader = useCallback(
    ({
      section,
    }: {
      section: {
        title: string;
        data: MatchProfile[];
        startIndex?: number;
        bucketName: string;
      };
    }) => {
      if (section.bucketName === 'POKE') {
        return null;
      }
      if (section.bucketName === 'COMPLIMENTED') {
        return null;
      }
      return (
        <Show when={section.title !== 'locked-matches'}>
          <View style={styles.sectionHeader}>
            <HeartIcon
              isFilled
              color={colors.primary.blueShadesBlue_4}
              gradientColors={['#BEECFE', '#F5FDFF']}
              size={16}
              strokeWidth={1.6}
            />
            <StyledText variant="h4">
              {section.title === 'OTHER' ? 'Liked you' : section.title}
            </StyledText>
          </View>
        </Show>
      );
    },
    []
  );

  useSchmoozedYouTabVisit({
    fetchNewMatches: () => {
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
        exact: true,
      });
    },
  });
  const previousScrollY = useRef(0);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const currentScrollY = contentOffset.y;
    const isScrollingDown = currentScrollY > previousScrollY.current;

    // Check if user is near the bottom (500px threshold for smooth pagination)
    const distanceFromBottom =
      contentSize.height - (layoutMeasurement.height + contentOffset.y);
    const isNearBottom = distanceFromBottom < 500;

    // Debug logging for scroll position
    if (isNearBottom && isScrollingDown) {
      console.log('======>>> Near bottom detected:', {
        distanceFromBottom,
        isScrollingDown,
        userHasUnlimitedLikes: data?.userHasUnlimitedLikes,
        hasBuckets: !!data?.bucketedSyMatches,
        bucketsCount: data?.bucketedSyMatches?.length,
      });
    }

    // Trigger pagination when scrolling down and near bottom
    // Only for users with unlimited likes - free users see locked matches
    if (
      isNearBottom &&
      isScrollingDown &&
      data?.bucketedSyMatches &&
      data?.userHasUnlimitedLikes
    ) {
      console.log('======>>> Conditions met, checking buckets...');

      for (const bucket of data.bucketedSyMatches) {
        console.log(`======>>> Checking bucket: ${bucket.name} (${bucket.id})`);

        // Skip POKE and COMPLIMENTED buckets
        if (bucket.name === 'POKE' || bucket.name === 'COMPLIMENTED') {
          console.log(
            `======>>> Skipping ${bucket.name} bucket (horizontal scroll)`
          );
          continue;
        }

        // Skip if this bucket is already being paginated
        if (paginatingBucketsRef.current.has(bucket.id)) {
          console.log(
            `======>>> Bucket ${bucket.id} already paginating, skipping`
          );
          continue;
        }

        const totalMatches = bucket.matches.length;
        const hasMoreAfter = bucket.hasMoreAfter;

        console.log(`======>>> Bucket ${bucket.name} (${bucket.id}):`, {
          totalMatches,
          hasMoreAfter,
          shouldPaginate: hasMoreAfter,
        });

        // For unlimited users, just check if more data is available
        if (hasMoreAfter) {
          console.log(
            `======>>> ✅ Triggering for bucket ${bucket.name} (${bucket.id}), matches: ${totalMatches}`
          );

          // Mark this bucket as being paginated
          paginatingBucketsRef.current.add(bucket.id);

          // Trigger pagination
          paginateBucket(bucket.id, 20);

          // Clear the flag after a delay to allow retry if needed
          setTimeout(() => {
            paginatingBucketsRef.current.delete(bucket.id);
          }, 2000);

          // BREAK after triggering the first eligible bucket to avoid firing multiple at once
          break;
        }
      }
    }

    // Show locked matches sheet at absolute bottom
    const isAtBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 20;
    if (isAtBottom && hasSomeLockedMatches && isScrollingDown) {
      if (!pokeProfiles?.length) {
        moreMatchesSheetRef.current?.present();
      }
    }

    previousScrollY.current = currentScrollY;
  };

  const isEmptyFieldVisible = useMemo(() => {
    const emptyFields = {
      only_with_hometown: !user?.hometown,
      only_with_religious_belief: !user?.religiousBelief,
      only_with_dating_intentions: !user?.datingIntentions,
    };
    return emptyFields[selectedChip] ?? false;
  }, [selectedChip, user]);

  const selectTabAndGetData = useCallback(
    (filterKey: string) => {
      setSelectedChip(filterKey);
      toggleFilter(filterKey);
    },
    [toggleFilter]
  );

  const updateFetchingState = useCallback(
    (key: keyof SchmoozedYouFilterFieldFlags, tab: string) => {
      queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
        QueryKeyGenerator.SchmoozedYouFilterField(),
        (prev: SchmoozedYouFilterFieldFlags) => {
          return {
            ...prev,
            [key]: true,
          };
        }
      );
      selectTabAndGetData(tab);
    },
    [queryClient, selectTabAndGetData]
  );

  const onUpdateHometown = useCallback(() => {
    updateFetchingState('isHometownFetching', 'only_with_hometown');
  }, [updateFetchingState]);

  const onUpdateReligiousBelief = useCallback(() => {
    updateFetchingState(
      'isReligiousBeliefFetching',
      'only_with_religious_belief'
    );
  }, [updateFetchingState]);

  const onUpdateDatingIntentions = useCallback(() => {
    updateFetchingState(
      'isDatingIntentionsFetching',
      'only_with_dating_intentions'
    );
  }, [updateFetchingState]);

  const sendExploreNowEvent = useCallback(() => {
    const optionsKeyValue = {
      all: 'All',
      only_verified_profiles: 'Verified profiles',
      only_active_today: 'Active today',
      only_with_dating_intentions: 'Dating goal',
      only_with_prompts: 'Filled prompts',
      only_with_hometown: 'Hometown',
      only_with_religious_belief: 'Religious belief',
      only_nearby_profiles: 'Near you',
      only_with_compliments: 'Compliments',
    };
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouEmptyfilter,
      eventName: 'Explore now button',
      properties: {
        filter: optionsKeyValue[selectedChip],
      },
    });
  }, [selectedChip]);
  const onTapExploreNow = useCallback(() => {
    sendExploreNowEvent();
    isTapExploreNow.current = true;
    selectTabAndGetData('all');
    setTimeout(() => {
      isTapExploreNow.current = false;
    }, 1000);
  }, [selectTabAndGetData, sendExploreNowEvent]);

  const renderEmptyField = useMemo(() => {
    const emptyComponents: Record<
      string,
      { condition: boolean; component: JSX.Element }
    > = {
      only_with_hometown: {
        condition: !user?.hometown,
        component: (
          <EmptyHometown
            onTapAddNow={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.SchmoozedYouEmptyfilter,
                eventName: 'Add now button',
                properties: {
                  filter: 'Hometown',
                },
              });
              bottomSheetRef.current?.present();
            }}
          />
        ),
      },
      only_with_religious_belief: {
        condition: !user?.religiousBelief,
        component: <EmptyReligiousBelief onSuccess={onUpdateReligiousBelief} />,
      },
      only_with_dating_intentions: {
        condition: !user?.datingIntentions,
        component: <EmptyDatingGoals onSuccess={onUpdateDatingIntentions} />,
      },
    };

    return emptyComponents[selectedChip]?.condition ? (
      emptyComponents[selectedChip].component
    ) : (
      <View />
    );
  }, [
    user?.hometown,
    user?.religiousBelief,
    user?.datingIntentions,
    onUpdateReligiousBelief,
    onUpdateDatingIntentions,
    selectedChip,
  ]);

  const emptyStateTitle = useMemo(() => {
    if (selectedChip === 'only_with_hometown') {
      return `There are no matches from ${
        user?.hometown ?? 'your area'
      } right now.`;
    } else if (selectedChip === 'only_with_dating_intentions') {
      return `There are no matches looking for a ${
        user?.datingIntentions ?? 'specific intention'
      } right now.`;
    } else if (selectedChip === 'only_with_religious_belief') {
      return `There are no matches with ${
        user?.religiousBelief ?? 'your'
      } preferences right now.`;
    }
    return 'No matches found.';
  }, [
    selectedChip,
    user?.datingIntentions,
    user?.hometown,
    user?.religiousBelief,
  ]);

  const highlightWord = useMemo(() => {
    if (selectedChip === 'only_with_hometown') {
      return user?.hometown ?? '';
    } else if (selectedChip === 'only_with_dating_intentions') {
      return user?.datingIntentions ?? '';
    } else if (selectedChip === 'only_with_religious_belief') {
      return user?.religiousBelief ?? '';
    }
    return '';
  }, [
    selectedChip,
    user?.datingIntentions,
    user?.hometown,
    user?.religiousBelief,
  ]);

  const emptyStateSubtitle = useMemo(() => {
    return `But ${
      allFilterCount > 500 ? `500+` : allFilterCount.toString()
    } more matches are waiting, start explore now`;
  }, [allFilterCount]);
  /* const onNotifyPress = useCallback(()=>{

  },[])
  const onNotifyDismiss = useCallback(()=>{

  },[])*/
  const onPokeHeaderPress = useCallback(() => {
    if (!syGrid?.length) return;
    const lastSectionIndex = syGrid.length - 1;
    const lastSection = syGrid[lastSectionIndex];
    const lastItemIndex = lastSection.data.length;

    sectionListRef.current?.scrollToLocation({
      itemIndex: lastItemIndex,
      sectionIndex: lastSectionIndex,
      animated: true,
      viewPosition: 0,
    });
  }, [syGrid]);

  const seeAllComplimentedYou = useCallback(() => {
    navigation.navigate('FilteredAllProfiles', {
      profiles:
        syGrid?.find((item) => item.title == 'COMPLIMENTED')?.data ?? [],
    });
  }, [navigation, syGrid]);

  const seeAllPokedYou = useCallback(() => {
    navigation.navigate('FilteredAllProfiles', {
      profiles: syGrid?.find((item) => item.title == 'POKE')?.data ?? [],
    });
  }, [navigation, syGrid]);

  const toastShown = useRef(false);
  useEffect(() => {
    setTimeout(() => {
      if (
        initData?.userAppConfig?.poke?.showPokeNotificationNudge &&
        !toastShown.current
      ) {
        toastShown.current = true;
        Toast.show({
          type: 'pokeToast',
          onHide: () => {
            initMutate({
              poke: {
                ...(initData?.userAppConfig?.poke || {}),
                showPokeNotificationNudge: false,
              },
            });
          },
          text1:
            'No profiles to Poke right now. We’ll notify you when new profiles appears.',
          props: {
            imageSource: require('@images/poke/poke-circle.webp'),
          },
        });
      }
    }, 2000);
  }, [initData?.userAppConfig?.poke, initMutate]);
  const u2_pokes_count = useMemo(() => {
    return syGrid?.find((item) => item.title == 'Poked you')?.data?.length ?? 0;
  }, [syGrid]);
  const totalSyProfiles = useMemo(() => {
    return syGrid?.reduce((acc, item) => acc + item.data.length, 0) ?? 0;
  }, [syGrid]);

  const onDismissUndoInfo = useCallback(() => {
    setIsUndoInfoModalVisible(false);
  }, []);
  const [isUndoInfoModalVisible, setIsUndoInfoModalVisible] = useState(false);

  const onPressUndoSnooze = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Undo Button Clicked',
      properties: {
        undo_balance: totalUndosLeft,
        undo_ab_exp_variant: undoVariant,
        undo_button_state: undoProfile ? 'enabled' : 'disabled',
      },
    });
    if (undoProfile) {
      if (undoVariant === 'B' && totalUndosLeft < 1) {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'UNDO_SNOOZE',
            isSwipeable: false,
            source: 'Schmoozed You Screen',
          },
        });
        return;
      }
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
      const myZodiac = user?.sunsign ?? '';
      const u2Zodiac = undoProfile?.otherUserProfile?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Match card',
        properties: {
          incognito_mode: incognitoStatus ? 'on' : 'off',
          screen: 'SchmoozedYou',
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
          undo_balance: totalUndosLeft,
          undo_ab_exp_variant: undoVariant,
          undo_button_state: undoProfile ? 'enabled' : 'disabled',
          interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
          no_of_interests: noOfInterests,
          user_zodiac: myZodiac || 'not visible',
          other_user_zodiac: u2Zodiac || 'not visible',
          are_zodiacs_same: areZodiacsSame,
        },
      });
      navigation.navigate('ReactToMatch', {
        from: 'undo_snooze',
        item: undoProfile,
        indexOfMatch: 0,
      });
    } else {
      setIsUndoInfoModalVisible(true);
    }
  }, [
    incognitoStatus,
    navigation,
    totalUndosLeft,
    undoProfile,
    undoVariant,
    user?.sunsign,
  ]);

  return (
    <>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <View style={[styles.header, wrapperStyle]}>
            <View style={styles.headerWrapper}>
              <HeaderProfileButton onPress={goToProfileScreen} />
              <View style={styles.headingWrapper}>
                <OutlinedText variant="h2-pro">Schmoozed you</OutlinedText>
              </View>
              <Pressable style={styles.undoIcon} onPress={onPressUndoSnooze}>
                <UndoIcon
                  size={20}
                  strokeWidth={1.6}
                  color={
                    undoProfile
                      ? colors.primary.yaleBlue
                      : colors.typography.blueDisabled
                  }
                />
              </Pressable>
              <TopNavIconButton
                size="md"
                hitSlop={{
                  top: dimensions[2],
                  bottom: dimensions[2],
                  left: dimensions[2],
                  right: dimensions[2],
                }}
                icon={
                  <FilterIcon />
                  // <PreferenceIcon
                  //   color={colors.primary.yaleBlue}
                  //   size={dimensions[5]}
                  // />
                }
                onPress={goToFilterScreen}
                // onPress={goToSettingsScreen}
              />
            </View>
            <Show when={hasMatches}>
              <FilterList
                selectedChip={selectedChip}
                setOneTimeRef={setOneTimeRef}
                setSelectedChip={setSelectedChip}
              />
            </Show>
          </View>
          <Show fallback={<NoSchmoozedYouMatchesLayer />} when={hasMatches}>
            <Show fallback={renderEmptyField} when={!isEmptyFieldVisible}>
              <Show fallback={<MatchLoadingFallback />} when={!isRefetching}>
                <Show
                  when={syGrid.length > 0}
                  fallback={
                    <EmptyFilterData
                      highlightWord={highlightWord}
                      subtitle={emptyStateSubtitle}
                      title={emptyStateTitle}
                      onTapExploreNow={onTapExploreNow}
                    />
                  }
                >
                  <SectionList
                    ref={sectionListRef}
                    renderItem={renderSection}
                    renderSectionHeader={renderSectionHeader}
                    scrollEventThrottle={16}
                    sections={syGrid || []}
                    showsVerticalScrollIndicator={false}
                    stickySectionHeadersEnabled={false}
                    ListFooterComponent={
                      pokeProfiles?.length ? (
                        <View>
                          {totalSyProfiles > 0 && (
                            <FastImage
                              source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
                              style={{
                                alignSelf: 'center',
                                height: 4,
                                width: dimensions[40],
                                marginTop: dimensions[6],
                                marginBottom: dimensions[3],
                              }}
                            />
                          )}
                          <ToPoke heading="They didn’t react yet. Nudge?" />
                        </View>
                      ) : null
                    }
                    ListHeaderComponent={
                      <>
                        {user?.incognitoStatus ? (
                          <View style={{ paddingHorizontal: dimensions[5] }}>
                            <IncognitoModeOffNudgeCard
                              isPokeProfilesPresent={u2_pokes_count > 0}
                              isSyProfilesPresent={(syGrid?.length ?? 0) > 0}
                              onPressOff={() => setIncognitoOffModal(true)}
                            />
                          </View>
                        ) : null}
                        {syGrid?.findIndex(
                          (item) =>
                            item.title == 'POKE' && item.data?.length > 0
                        ) !== -1 ? (
                          <>
                            {user?.gender === 'Male' &&
                              totalSyProfiles > 12 && (
                                <PokeHeader
                                  source="schmoozed-you"
                                  u2_pokes_count={u2_pokes_count}
                                  is_ai_match_search_eligible={
                                    hasMatches
                                      ? user?.gender === 'Female'
                                      : false
                                  }
                                  onPress={onPokeHeaderPress}
                                />
                              )}
                            <PokedYou
                              navigateToMatchScreen={navigateToMatchScreen}
                              seeAllPokedYou={seeAllPokedYou}
                              title={'Poked you'}
                              data={
                                syGrid?.find((item) => item.title == 'POKE')
                                  ?.data ?? []
                              }
                            />
                          </>
                        ) : null}
                        {syGrid?.findIndex(
                          (item) =>
                            item.title == 'COMPLIMENTED' &&
                            item.data?.length > 0
                        ) !== -1 ? (
                          <ComplimentSection
                            navigateToMatchScreen={navigateToMatchScreen}
                            seeAllComplimentYou={seeAllComplimentedYou}
                            title={'Complimented you'}
                            data={
                              syGrid?.find(
                                (item) => item.title == 'COMPLIMENTED'
                              )?.data ?? []
                            }
                          />
                        ) : null}
                      </>
                    }
                    keyExtractor={(item) =>
                      item.otherUserProfile.userId.toString()
                    }
                    onScroll={handleScroll}
                  />
                  {/* <View style={styles.firstMatchTipWrapper}>
                    <FirstMatchTip />
                  </View> */}
                </Show>
              </Show>
            </Show>
          </Show>
          <Show when={!hasCrushMatches}>
            <PauseModeContent />
          </Show>
        </View>
        <Show
          when={
            hasMatches ? user?.gender === 'Female' && !showSearchNudge : false
          }
        >
          <Pressable
            style={{
              position: 'absolute',
              bottom: dimensions[4],
              // right: dimensions[4],
              backgroundColor: colors.background.arcticBlue,
              alignContent: 'center',
              justifyContent: 'center',
              borderTopLeftRadius: 12,
              borderBottomLeftRadius: 12,
              padding: dimensions[1.5],
              paddingRight: dimensions[3],
              alignSelf: 'flex-end',
            }}
            onPress={() => {
              navigation.navigate('AdvancedFiltersScreen');
              // navigation.navigate('AISchmoozedYouSearch', {
              //   source: 'SCHMOOZED_YOU',
              //   sourceForEvent: 'Schmoozed You',
              // });
              AnalyticsManager.logEvent({
                eventType: EventEnum.SchmoozedYouScreen,
                eventName: 'Search CTA Clicked',
                properties: {
                  u2_pokes: u2_pokes_count,
                  pokeProfiles: pokeProfiles?.length,
                  syProfiles: syGrid.reduce(
                    (acc, curr) => acc + (curr?.data?.length || 0),
                    0
                  ),
                },
              });
            }}
          >
            <View
              style={{
                height: 52,
                width: 52,
                borderRadius: 12,
                padding: dimensions[4],
                backgroundColor: colors.primary.blueShadesBlue_1,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FilterWhiteIcon />
              {/* <AnimatedLottieView
                autoPlay
                cacheComposition
                loop={false}
                resizeMode="cover"
                source={require('@lottie/common/ai-search-icon.json')}
                style={{ width: dimensions[10], height: dimensions[10] }}
              /> */}
            </View>
          </Pressable>
        </Show>
        <TooltipUndoTips isAvailable={!!undoProfile} />
      </ScreenFrame>
      <BottomSheet ref={moreMatchesSheetRef}>
        <MoreMatchesSheet
          onPressSeeWhoLikesYou={() => onPressSeeWhoLikesYou('more_matches')}
        />
      </BottomSheet>
      <BottomSheet ref={whatDidYouLikeSheetRef}>
        <MatchRecFeedbackSheet
          from="SY"
          photoUrl={matchFeedbackNudgeData?.profile?.photoUrl ?? ''}
          userName={matchFeedbackNudgeData?.profile?.name ?? ''}
          onPressHelpUsKnowType={onPressHelpUsKnowType}
        />
      </BottomSheet>
      <BottomSheet ref={bottomSheetRef} name="hometown" snapPoints={['90%']}>
        <HometownSheet
          hometown={user?.hometown}
          title="Add your hometown to use this filter"
          onPress={onSaveHomeTown}
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={incognitoOffModal}
      >
        <Suspense fallback={<View />}>
          <IncognitoOffModal onClose={() => setIncognitoOffModal(false)} />
        </Suspense>
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={
          hasMatches ? showSearchNudge && user?.gender === 'Female' : false
        }
      >
        <Pressable
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
          }}
          onPress={() => {
            setShowSearchNudge(false);
            primitiveStorage.set(
              MetaInfoStorageKeys.SchmoozeYouSearchKey,
              'true'
            );
          }}
        >
          <LinearGradient
            end={{ x: 0, y: 1 }}
            locations={[0, 0.5, 0.7519, 1]}
            start={{ x: 0, y: 0 }}
            colors={[
              'rgba(102, 102, 102, 0)',
              'rgba(0, 0, 0, 0.48)',
              'rgba(0, 0, 0, 0.72)',
              'rgba(0, 0, 0, 0.8)',
            ]}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
            }}
          >
            <View
              style={{
                position: 'absolute',
                bottom: dimensions[20],
                right: 0,
              }}
            >
              <View
                style={{
                  backgroundColor: colors.greenShades.gShadesGreen_10,
                  borderRadius: borderRadii.sm,
                  paddingHorizontal: dimensions[3],
                  paddingVertical: dimensions[2],
                  marginRight: dimensions[4],
                }}
              >
                <StyledText variant="b2-m">
                  Filter your matches instantly
                </StyledText>
              </View>
              <View
                style={{
                  alignSelf: 'flex-end',
                  marginRight: dimensions[9],
                  marginBottom: dimensions[4],
                }}
              >
                <Triangle
                  color={colors.background.white}
                  position="down"
                  size={dimensions[1.5]}
                />
              </View>
              <Pressable
                style={{
                  backgroundColor: colors.background.arcticBlue,
                  alignContent: 'center',
                  justifyContent: 'center',
                  borderTopLeftRadius: 12,
                  borderBottomLeftRadius: 12,
                  padding: dimensions[1.5],
                  alignSelf: 'flex-end',
                  paddingRight: dimensions[3],
                }}
                onPress={() => {
                  primitiveStorage.set(
                    MetaInfoStorageKeys.SchmoozeYouSearchKey,
                    'true'
                  );
                  setShowSearchNudge(false);
                  navigation.navigate('AdvancedFiltersScreen');
                  // navigation.navigate('AISchmoozedYouSearch', {
                  //   source: 'SCHMOOZED_YOU',
                  //   sourceForEvent: 'Schmoozed You',
                  // });
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.SchmoozedYouScreen,
                    eventName: 'Search CTA Clicked',
                    properties: {
                      u2_pokes: u2_pokes_count,
                      pokeProfiles: pokeProfiles?.length,
                      syProfiles: syGrid.reduce(
                        (acc, curr) => acc + (curr?.data?.length || 0),
                        0
                      ),
                    },
                  });
                }}
              >
                <View
                  style={{
                    height: 52,
                    width: 52,
                    borderRadius: 12,
                    padding: dimensions[4],
                    backgroundColor: colors.primary.blueShadesBlue_1,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FilterWhiteIcon />
                  {/* <AnimatedLottieView
                    autoPlay
                    cacheComposition
                    loop={false}
                    resizeMode="cover"
                    source={require('@lottie/common/ai-search-icon.json')}
                    style={{ width: dimensions[10], height: dimensions[10] }}
                  /> */}
                </View>
              </Pressable>
            </View>
          </LinearGradient>
        </Pressable>
      </Modal>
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
    </>
  );
};

const SchmoozedYouScreenWithContext = ({ ...props }: Props) => {
  return (
    <IncognitoModalProvider>
      <SchmoozedYouScreen {...props} />
    </IncognitoModalProvider>
  );
};

export default SchmoozedYouScreenWithContext;

// const WINDOW_WIDTH = Dimensions.get('window').width;
// const NotifyMeNudge = ({
//   onNotifyDismiss,
// }: {
//   isDisabled?: boolean;
//   onNotifyPress?: () => void;
//   onNotifyDismiss?: () => void;
// }) => {
//   const slideAnim = useRef(
//     new Animated.Value(Dimensions.get('window').height)
//   ).current;

//   useEffect(() => {
//     Animated.timing(slideAnim, {
//       toValue: 0,
//       duration: 300,
//       useNativeDriver: true,
//     }).start();
//   }, [slideAnim]);

//   const handleDismiss = () => {
//     Animated.timing(slideAnim, {
//       toValue: Dimensions.get('window').height,
//       duration: 300,
//       useNativeDriver: true,
//     }).start(() => {
//       onNotifyDismiss?.();
//     });
//   };

//   return (
//     <Animated.View
//       style={{
//         padding: dimensions[3],
//         borderRadius: borderRadii.md,
//         transform: [{ translateY: slideAnim }],
//         backgroundColor: colors.primary.blueShadesBlue_11,
//         marginTop: dimensions[3],
//       }}
//     >
//       <View style={{ flexDirection: 'row' }}>
//         <View
//           style={{
//             flexDirection: 'row',
//             alignItems: 'center',
//             maxWidth: WINDOW_WIDTH * 0.78,
//           }}
//         >
//           <FastImage
//             source={require('@images/poke/PokeWithBg.webp')}
//             style={{ width: 44, aspectRatio: 1, marginRight: dimensions[3] }}
//           />
//           <StyledText
//             numberOfLines={0}
//             style={{ color: colors.typography.onyx, flexShrink: 1 }}
//             variant="b2-m"
//           >
//             No profiles to Poke at this time. We’ll notify you as soon as new
//             profiles appear.
//           </StyledText>
//         </View>
//         <View style={{ flex: 1 }} />
//         <TouchableOpacity hitSlop={dimensions[4]} onPress={handleDismiss}>
//           <CrossIcon color={colors.typography.tDisabled} size={dimensions[4]} />
//         </TouchableOpacity>
//       </View>
//       {/* {isDisabled?<View style={{paddingHorizontal:dimensions[2],paddingVertical:dimensions[1],borderRadius:borderRadii.md,borderWidth:1,borderColor:colors.divider.dividerBlueDiv,alignSelf:'flex-end'}}>
//       <StyledText style={{color:colors.divider.dividerBlueDiv}} variant='b2-m'>
//       Notifications ON
//       </StyledText>
//       </View>:<TouchableOpacity style={{paddingHorizontal:dimensions[2],paddingVertical:dimensions[1],borderRadius:borderRadii.md,borderWidth:1,borderColor:colors.primary.yaleBlue,alignSelf:'flex-end'}} onPress={onNotifyPress}>
//         <StyledText style={{color:colors.primary.yaleBlue}} variant='b2-m'>
//         Notify me
//         </StyledText>
//         </TouchableOpacity>} */}
//     </Animated.View>
//   );
// };

export const PokeHeader = React.memo(
  ({
    onPress,
    source,
    u2_pokes_count,
    is_ai_match_search_eligible,
  }: {
    onPress: () => void;
    source?: 'meme-swipe' | 'schmoozed-you';
    u2_pokes_count: number;
    is_ai_match_search_eligible: boolean;
  }) => {
    const { data: pokeProfilesData } = useToPokeProfiles();
    const { sections: syGrid } = useCalculateSyGrid();
    const pokeProfiles = useMemo(
      () => pokeProfilesData?.suggestions,
      [pokeProfilesData]
    );
    const { data: matches } = useSchmoozedYouMatchesV2();
    const { data: configData } = useFetchInitData();
    const pokedProfiles = useMemo(
      () =>
        matches?.bucketedSyMatches.flatMap((bucket) =>
          bucket.matches.filter((match) => match.matchUserActions?.pokeNote)
        ),
      [matches]
    );
    const profiles = useMemo(() => {
      if (source === 'schmoozed-you') {
        return pokeProfiles;
      } else if (pokedProfiles?.length) {
        return pokedProfiles;
      }
      return pokeProfiles;
    }, [pokedProfiles, source, pokeProfiles]);
    const profileCount = useMemo(() => {
      if (source === 'schmoozed-you') {
        return pokeProfilesData?.totalPokeSuggestionCount;
      } else if (pokedProfiles?.length) {
        return pokedProfiles.length;
      }
      return pokeProfilesData?.totalPokeSuggestionCount;
    }, [
      pokeProfilesData?.totalPokeSuggestionCount,
      pokedProfiles?.length,
      source,
    ]);
    const pronoun = useMemo(() => {
      if (!profiles?.length) return '';
      if (profiles.length > 1) {
        return 'them';
      }
      const gender = profiles[0].otherUserProfile.gender;
      if (gender === 'Female') {
        return 'her';
      } else if (gender === 'Male') {
        return 'him';
      } else {
        return 'them';
      }
    }, [profiles]);
    useEffect(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PokeNudge,
        eventName: 'Appeared',
        properties: {
          screen: source,
          type: u2_pokes_count > 0 ? 'u2_poke' : 'poke',
          u2_pokes: u2_pokes_count,
          pokeProfiles: pokeProfiles?.length,
        },
      });
    }, [source, pokeProfiles?.length, u2_pokes_count]);
    useEffect(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Opened',
        properties: {
          u2_pokes: u2_pokes_count,
          pokeProfiles: pokeProfiles?.length,
          is_ai_match_search_eligible: is_ai_match_search_eligible,
          syProfiles: syGrid.reduce(
            (acc, curr) => acc + (curr?.data?.length || 0),
            0
          ),
        },
      });
    }, [
      is_ai_match_search_eligible,
      pokeProfiles?.length,
      syGrid,
      u2_pokes_count,
    ]);
    const firstUserName = useMemo(() => {
      if (!profiles?.length) return '';
      return profiles[0].otherUserProfile?.firstName ?? '';
    }, [profiles]);

    const sendEventAndOnPress = useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PokeNudge,
        eventName: 'Clicked',
        properties: {
          screen: source,
          type: u2_pokes_count > 0 ? 'u2_poke' : 'poke',
          total_u2_profiles: u2_pokes_count,
          pokeProfiles: pokeProfiles?.length,
        },
      });
      onPress();
    }, [source, u2_pokes_count, pokeProfiles?.length, onPress]);

    if (!profiles?.length) return null;
    return (
      <TouchableOpacity
        style={{
          // width: '100%',
          backgroundColor: colors.primary.blueShadesBlue_11,
          padding: dimensions[2],
          borderRadius: source == 'meme-swipe' ? borderRadii.sm : undefined,
          flexDirection: 'row',
          alignItems: 'center',
          // borderWidth: source == 'meme-swipe' ? 1 : 0,
          // borderColor: colors.divider.dividerBlueDiv,
        }}
        onPress={sendEventAndOnPress}
      >
        <View style={{ flex: 1, flexShrink: 1 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: dimensions[1],
            }}
          >
            <StyledText
              style={{ letterSpacing: 1, color: colors.typography.blueDivText }}
              variant="c1-m"
            >
              {source == 'schmoozed-you'
                ? '👉 POKE ' + pronoun.toUpperCase()
                : pokedProfiles?.length
                ? '😋 HI, MISS POPULAR'
                : '👉 POKE ' + pronoun.toUpperCase()}
            </StyledText>
            {source === 'meme-swipe' &&
              !configData?.userAppConfig?.poke?.previousPokeDate && (
                <View
                  style={{
                    paddingHorizontal: dimensions[1],
                    backgroundColor: colors.semantics.cinnamonRed,
                    borderRadius: borderRadii.sm,
                    marginLeft: dimensions[2],
                  }}
                >
                  <StyledText
                    style={{ color: colors.typography.typoWhite }}
                    variant="c1-m"
                  >
                    NEW
                  </StyledText>
                </View>
              )}
          </View>
          {profiles?.length === 1 ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <StyledText
                variant="b2-m"
                style={{
                  color: colors.primary.blueShadesBlue_1,
                  flexShrink: 1,
                }}
              >
                {source == 'schmoozed-you'
                  ? `${firstUserName} saw your profile but didn’t react.`
                  : pokedProfiles?.length
                  ? `${firstUserName} just poked you! See what ${
                      profiles?.[0]?.otherUserProfile?.gender === 'Female'
                        ? 'she'
                        : 'he'
                    } said?`
                  : `${firstUserName} saw your profile but didn’t react.`}
              </StyledText>
            </View>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <StyledText
                variant="b2-m"
                style={{
                  color: colors.primary.blueShadesBlue_1,
                  flexShrink: 1,
                  borderWidth: 1,
                  borderColor: colors.common.transparent,
                }}
              >
                {source == 'schmoozed-you'
                  ? `${firstUserName} & ${
                      profileCount ? profileCount - 1 : profiles.length - 1
                    } ${
                      (profileCount || 0) - 1 > 1 ? 'others' : 'other'
                    } saw your profile but didn’t react.`
                  : pokedProfiles?.length
                  ? `${firstUserName} & ${
                      profileCount ? profileCount - 1 : profiles.length - 1
                    } ${
                      (profileCount || 0) - 1 > 1 ? 'others' : 'other'
                    } just poked you! See what they said?`
                  : `${firstUserName} & ${
                      profileCount ? profileCount - 1 : profiles.length - 1
                    } ${
                      (profileCount || 0) - 1 > 1 ? 'others' : 'other'
                    } saw your profile but didn’t react.`}
              </StyledText>
            </View>
          )}
        </View>
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: dimensions[2],
          }}
        >
          <View style={{ flexDirection: 'row' }}>
            {profiles.slice(0, 1).map((item, index) => {
              return (
                <FastImage
                  key={item.otherUserProfile.userId}
                  source={{
                    uri: item.otherUserProfile.userMedia?.[0]?.photoUrl,
                  }}
                  style={{
                    width: dimensions[10],
                    aspectRatio: 1,
                    borderRadius: dimensions[5],
                    marginLeft: index ? dimensions[6] * -1 : 0,
                    zIndex: profiles.length - index,
                    borderWidth: 1.5,
                    borderColor: colors.primary.blueShadesBlue_11,
                  }}
                />
              );
            })}
          </View>
          <FastImage
            resizeMode="contain"
            source={require('@images/poke/circularPoke.webp')}
            style={{
              width: dimensions[5],
              aspectRatio: 1,
              borderRadius: borderRadii.full,
              position: 'absolute',
              bottom: dimensions[1] * -1,
              zIndex: profiles.length,
              borderColor: colors.primary.blueShadesBlue_11,
            }}
          />
        </View>
      </TouchableOpacity>
    );
  }
);

export const TooltipUndoTips = ({
  wrapperStyle,
  isAvailable,
}: {
  wrapperStyle?: ViewStyle;
  isAvailable: boolean;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    let showTimeout: ReturnType<typeof setTimeout>;
    let hideTimeout: ReturnType<typeof setTimeout>;
    const undoTipsShown =
      primitiveStorage.getBoolean(MetaInfoStorageKeys.UndoTipsShown) ?? false;

    if (!isAvailable) {
      setIsVisible(false);
      return;
    }

    if (!undoTipsShown && isFocused) {
      showTimeout = setTimeout(() => {
        setIsVisible(true);
        hideTimeout = setTimeout(() => {
          primitiveStorage.set(MetaInfoStorageKeys.UndoTipsShown, true);
          setIsVisible(false);
        }, 3000);
      }, 1000);
    }

    return () => {
      clearTimeout(showTimeout);
      clearTimeout(hideTimeout);
    };
  }, [isAvailable, isFocused]);

  if (!isVisible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={[styles.tooltipWrapper, wrapperStyle]}
    >
      <FastImage
        resizeMode="contain"
        source={require('@images/common/black-tip.webp')}
        style={styles.tipIcon}
      />
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          Undo your last snooze to see again
        </StyledText>
      </View>
    </Animated.View>
  );
};
