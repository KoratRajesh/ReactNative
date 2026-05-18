import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  FilterIcon,
  HeartIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
  UndoIcon,
} from '@components';
import {
  AdvancedFilterFTUE,
  EmptyFilterData,
  EmptyHometown,
  EmptyMatchmaker,
  FilterList,
  MatchItem,
  MatchLoadingFallback,
  MatchMakerInfoSheet,
  MoreMatchesSheet,
  NoSchmoozedYouMatchesLayer,
  PauseModeContent,
  SYListFooter,
  SYListHeader,
  TooltipUndoTips,
} from './components';
import { IncognitoModalProvider } from './providers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  LayoutChangeEvent,
  Modal,
  NativeScrollEvent,
  // NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  JSX,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { colors, dimensions } from '@foundation';
import {
  SchmoozedYouCacheData,
  SchmoozedYouFilterFieldFlags,
  SchmoozedYouMatchesV2QueryData,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSyBucketData,
  useInitDataMutation,
  useMatchFeedbackNudge,
  useOracleCuratedForYouQuery,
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
import { useCalculateSyGrid, useSchmoozedYouTabVisit } from './hooks';
import { defaultFilters } from './screens/AdvancedFiltersScreen/AdvancedFiltersScreen';
import { FlashList, FlashListRef } from '@shopify/flash-list';
import { HeaderProfileButton } from '../../components';
import { HometownSheet } from '../../../UserProfile/screens/UserProfileEdit/components/Fields/Hometown/components';
import { MatchProfile } from '@api/v3/matches/types';
import { useQueryClient } from '@providers';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { QueryKeyGenerator } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { MatchRecFeedbackSheet } from '../../../MatchFeedback/components';
import styles from './styles';
import type { AdvancedFilterType, Props } from './types';
import { FilterWhiteIcon } from '@components/oasis/Icon/Filter/FilterIcon';
import { PurchasableGroupTypes } from '@types';
import { useOptionalTabBarVisibility } from '../../providers/TabBarVisibilityProvider';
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

const AnimatedFlashList = Animated.createAnimatedComponent(
  FlashList
) as unknown as typeof FlashList;

const NUM_COLS = 2;

type SyFlatListItem = {
  type: 'HEADER' | 'GRID_ITEM';
  title?: string;
  match?: MatchProfile;
  isLocked?: boolean;
  flattenedIndex?: number;
};
const SchmoozedYouScreen = ({ navigation }: Props) => {
  const visibilityContext = useOptionalTabBarVisibility();
  const lastScrollYTabBar = useSharedValue(0);
  useFocusEffect(
    useCallback(() => {
      return () => {
        if (visibilityContext) {
          visibilityContext.translateY.value = withTiming(0, { duration: 300 });
        }
      };
    }, [visibilityContext])
  );
  const [showFilterFTUENudge, setShowFilterFTUENudge] = useState(false);
  const { data: pokeProfilesData } = useToPokeProfiles();
  const { data: initData } = useFetchInitData();
  const { mutate: initMutate } = useInitDataMutation();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  const sectionListRef = useRef<FlashListRef<SyFlatListItem>>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]), zIndex: 1 };
  const moreMatchesSheetRef = useRef<BottomSheetRef>(null);
  const setOneTimeRef = useRef(false);
  const [selectedChip, setSelectedChip] = useState<string>('all');
  const [isPaginating, setIsPaginating] = useState(false);
  const queryClient = useQueryClient();
  const skipOpenedEventRef = useRef(false);
  const { toggleFilter, paginateBucket } = useFetchSyBucketData();
  const paginatingBucketsRef = useRef<Set<number>>(new Set());
  const isPaginatingGlobalRef = useRef(false);
  const { data, isRefetching, isFetching, refetch } = useSchmoozedYouMatchesV2({
    filterKey: selectedChip,
  });

  // Filter button animation logic
  const [textWidth, setTextWidth] = useState(0);
  const animatedWidth = useSharedValue(0);
  // const lastAnimationTime = useRef(0);

  // Track filter changes and show loader for 1 second
  // const prevSelectedChipRef = useRef(selectedChip);
  // useEffect(() => {
  //   if (prevSelectedChipRef.current !== selectedChip) {
  //     console.log('[SchmoozedYouScreen] Filter changed, showing loader for 1s');
  //     setIsFilterSwitching(true);

  //     // Clear any existing timer
  //     if (filterSwitchTimerRef.current) {
  //       clearTimeout(filterSwitchTimerRef.current);
  //     }

  //     // Show loader for 1 second
  //     filterSwitchTimerRef.current = setTimeout(() => {
  //       setIsFilterSwitching(false);
  //     }, 0);

  //     prevSelectedChipRef.current = selectedChip;
  //   }

  //   return () => {
  //     if (filterSwitchTimerRef.current) {
  //       clearTimeout(filterSwitchTimerRef.current);
  //     }
  //   };
  // }, [selectedChip]);

  // setup for automatic refetch based on refetchAfterSecs from API response
  useSchmoozedYouRefetch({
    refetchAfterSecs: data?.refetchAfterSecs,
    refetch,
    isEnabled: true,
  });

  const { data: syCacheData } = useSchmoozedYouCache({
    select: (data) => ({
      recentMatches: data.recentMatches,
      profileVisitSet: data.profileVisitSet,
      hasUserDismissedReactionNudge: data.hasUserDismissedReactionNudge,
    }),
  });

  const isGoingToReactToMatchRef = useRef(false);
  const { activeFilterCount, activeFilterNames } = useMemo(() => {
    const filters = data?.advancedFilters;
    if (!filters) return { activeFilterCount: 0, activeFilterNames: '' };
    const active: AdvancedFilterType[] = [];
    if (
      (!!filters.minAge && filters.minAge !== defaultFilters.minAge) ||
      (!!filters.maxAge && filters.maxAge !== defaultFilters.maxAge)
    )
      active.push('age');
    if (
      (!!filters.minHeightInches &&
        filters.minHeightInches !== defaultFilters.minHeightInches) ||
      (!!filters.maxHeightInches &&
        filters.maxHeightInches !== defaultFilters.maxHeightInches)
    )
      active.push('height');
    if (
      filters.allowBeyondMaxDistance !== undefined &&
      filters.allowBeyondMaxDistance !== defaultFilters.allowBeyondMaxDistance
    )
      active.push('beyond_max_distance');
    if (
      !!filters.maxDistanceKm &&
      filters.maxDistanceKm !== defaultFilters.maxDistanceKm
    )
      active.push('distance');
    if ((filters.religiousBelief?.length ?? 0) > 0)
      active.push('religious_belief');
    if ((filters.datingIntentions?.length ?? 0) > 0)
      active.push('dating_intentions');
    if ((filters.smokingHabit?.length ?? 0) > 0) active.push('smoking_habit');
    if ((filters.drinkingHabit?.length ?? 0) > 0) active.push('drinking_habit');
    if ((filters.languages?.length ?? 0) > 0) active.push('languages');

    return {
      activeFilterCount: active.length,
      activeFilterNames: active.join(', '),
    };
  }, [data?.advancedFilters]);

  const [snapshotFilters, setSnapshotFilters] = useState({
    count: activeFilterCount,
    names: activeFilterNames,
  });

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
        skipOpenedEventRef.current = true;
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

  const {
    sections: syGrid,

    calculateNextNMatches,
  } = useCalculateSyGrid(data);

  const [incognitoOffModal, setIncognitoOffModal] = useState(false);

  const { data: user } = useUserDetailsQuery();
  const fieldFillStatus =
    queryClient.getQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField()
    );

  const hasMatches = useMemo(() => {
    return (
      (data?.filterConfig?.filters?.find((filter) => filter.key === 'all')
        ?.count ?? 0) > 0
    );
  }, [data?.filterConfig?.filters]);

  const totalSyProfiles = useMemo(() => {
    return syGrid?.reduce((acc, item) => acc + item.data.length, 0) ?? 0;
  }, [syGrid]);

  const showProfileListingView = useMemo(() => {
    return totalSyProfiles > 0 || activeFilterCount > 0 || hasMatches;
  }, [activeFilterCount, hasMatches, totalSyProfiles]);

  useEffect(() => {
    if (hasMatches && fieldFillStatus?.isHometownChange) {
      queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
        QueryKeyGenerator.SchmoozedYouFilterField(),
        (prev: SchmoozedYouFilterFieldFlags) => {
          return {
            ...prev,
            isHometownChange: false,
          };
        }
      );
      primitiveStorage.set(MetaInfoStorageKeys.SYRefetchCondition, 'refetch');
      refetch();
    }
  }, [
    fieldFillStatus?.isHometownChange,
    hasMatches,
    queryClient,
    refetch,
    toggleFilter,
  ]);

  // const allFilterCount = useMemo(() => {
  //   return (
  //     data?.filterConfig?.filters?.find((filter) => filter.key === 'all')
  //       ?.count ?? 0
  //   );
  // }, [data?.filterConfig?.filters]);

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

  const { data: availableItems } = useFetchAvailableItems();
  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;
  const hasAdvancedFilters = useMemo(() => {
    const { itemsExpireAt, itemsAvailable } = availableItems || {};
    return (
      (itemsExpireAt?.syAdvancedFilter ?? 0) > Date.now() ||
      (itemsAvailable?.syAdvancedFilter ?? 0) > 0
    );
  }, [availableItems]);

  const hasUnlimitedLikes = useMemo(() => {
    const { itemsExpireAt, itemsAvailable } = availableItems || {};
    return (
      (itemsExpireAt?.syUnlimitedLikes ?? 0) > Date.now() ||
      (itemsAvailable?.syUnlimitedLikes ?? 0) > 0
    );
  }, [availableItems]);

  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const hideMatchMaker = useMemo(() => {
    if (!curatedForYou) return true;
    const hasProfiles =
      curatedForYou.categories?.some((cat) => cat.profiles.length > 0) ?? false;
    return (
      !hasProfiles &&
      !curatedForYou.captureAboutMe &&
      !curatedForYou.captureIdealMatch
    );
  }, [curatedForYou]);

  useEffect(() => {
    if (
      selectedChip === 'only_matchmaker_profiles' &&
      hideMatchMaker &&
      totalSyProfiles === 0
    ) {
      setSelectedChip('all');
      toggleFilter('all');
    }
  }, [hideMatchMaker, selectedChip, toggleFilter, totalSyProfiles]);

  const visible_filters = useMemo(() => {
    return (
      data?.filterConfig?.filters
        ?.filter((filter) => {
          if (filter.count > 0) return true;
          if (filter.key === 'only_with_hometown') {
            return fieldFillStatus?.isHometownUpdated ?? false;
          }
          if (filter.key === 'only_matchmaker_profiles') {
            return !hideMatchMaker;
          }
          return false;
        })
        ?.map((f) => f.key)
        .join(', ') ?? ''
    );
  }, [
    data?.filterConfig?.filters,
    fieldFillStatus?.isHometownUpdated,
    hideMatchMaker,
  ]);

  const commonMixpanelProperties = useMemo(
    () => ({
      has_unlimited_likes: hasUnlimitedLikes ? 'yes' : 'no',
      has_advanced_filters: hasAdvancedFilters ? 'yes' : 'no',
      is_filter_button_visible: showProfileListingView ? 'yes' : 'no',
      visible_filters,
      default_filters_count: snapshotFilters.count,
      default_filters: snapshotFilters.names,
      chip: selectedChip,
    }),
    [
      selectedChip,
      hasAdvancedFilters,
      hasUnlimitedLikes,
      showProfileListingView,
      visible_filters,
      snapshotFilters,
    ]
  );

  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          ...commonMixpanelProperties,
          ...(properties ?? {}),
        },
      });
    },
    [commonMixpanelProperties]
  );

  const goToProfileScreen = useCallback(() => {
    skipOpenedEventRef.current = true;
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  }, [navigation]);

  const u2_pokes_count = useMemo(() => {
    return syGrid?.find((item) => item.title == 'POKE')?.data?.length ?? 0;
  }, [syGrid]);

  const isFocusedLoggedRef = useRef(false);
  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      isFocusedLoggedRef.current = false;
    });
    return unsubscribe;
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      if (skipOpenedEventRef.current) {
        skipOpenedEventRef.current = false;
        return;
      }
      if (isFocusedLoggedRef.current) return;
      const currentCount = activeFilterCount;
      const currentNames = activeFilterNames;
      setSnapshotFilters({ count: currentCount, names: currentNames });
      logEvent(EventEnum.SchmoozedYouScreen, 'Opened', {
        u2_pokes: u2_pokes_count,
        pokeProfiles: pokeProfiles?.length,
        is_ai_match_search_eligible: hasMatches
          ? user?.gender === 'Female'
          : false,
        syProfiles: syGrid.reduce(
          (acc, curr) => acc + (curr?.data?.length || 0),
          0
        ),
        default_filters_count: currentCount,
        default_filters: currentNames,
      });
      isFocusedLoggedRef.current = true;
    }, [
      activeFilterCount,
      activeFilterNames,
      hasMatches,
      logEvent,
      pokeProfiles?.length,
      syGrid,
      u2_pokes_count,
      user?.gender,
    ])
  );

  const goToFilterScreen = useCallback(
    (type: 'ftue' | 'floating_button' | 'top_nav' | 'edit_filter') => {
      //chip
      logEvent(EventEnum.SchmoozedYouScreen, 'Filter CTA Clicked', {
        type,
        // filters: <selected filters>
        // results: <count>"
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.TopNavBar,
        eventName: 'Pressed on tab',
        properties: {
          screen: 'Schmoozed You',
          tab: 'Filter',
        },
      });
      skipOpenedEventRef.current = true;
      navigation.navigate('AdvancedFilters', { source: type });
    },
    [logEvent, navigation]
  );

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
      const noOfInterests = item?.otherUserProfile?.userInterests?.length ?? 0;
      const noOfInsights =
        item?.otherUserProfile?.userMemeInsights?.length ?? 0;
      const myZodiac = user?.sunsign ?? '';
      const u2Zodiac = item?.otherUserProfile?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
      logEvent(EventEnum.MatchesTab, 'Match card', {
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
        insight_section_present: noOfInsights > 0 ? 'yes' : 'no',
        no_of_interests: noOfInterests,
        user_zodiac: myZodiac || 'not visible',
        other_user_zodiac: u2Zodiac || 'not visible',
        are_zodiacs_same: areZodiacsSame,
        // is_snoozed_profile: !!undoProfile,
      });
      skipOpenedEventRef.current = true;
      isGoingToReactToMatchRef.current = true;
      navigation.navigate('ReactToMatch', {
        item: item as unknown as MatchProfile,
        indexOfMatch: index,
      });
    },
    [
      logEvent,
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

  const onPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything: boolean
    ) => {
      if (type === 'SY_UNLIMITED_LIKES' && didBuyAnything) {
        primitiveStorage.set(MetaInfoStorageKeys.SYRefetchCondition, 'refetch');
        refetch();
      }
    },
    [refetch]
  );

  const onPressSeeWhoLikesYou = useCallback(
    (from: 'locked_profile' | 'more_matches') => {
      const filterKey =
        primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
      const queryData =
        queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
          QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey)
        );
      const bottomSheetConfig = queryData?.filterConfig.filters.find(
        (filter) => filter.key === filterKey
      )?.bottomSheetConfig;
      const pending_matches_match =
        bottomSheetConfig?.description?.match(/\d+/);
      const pending_matches = pending_matches_match
        ? parseInt(pending_matches_match[0], 10)
        : 0;
      moreMatchesSheetRef.current?.close();
      if (from === 'more_matches') {
        logEvent(EventEnum.UnlimitedLikesBS, 'Clicked', {
          from,
          filter: filterKey,
          screen: 'Schmoozed You',
          pending_matches,
        });
      }
      skipOpenedEventRef.current = true;
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'SY_UNLIMITED_LIKES',
          source:
            from === 'more_matches'
              ? 'unlimited-likes-bs'
              : 'blurred-locked-profiles',
          onSuccess: onPaymentSuccess,
        },
      });
    },
    [logEvent, navigation, onPaymentSuccess, queryClient]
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
        const filterKey =
          primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
        const queryData =
          queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
            QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey)
          );
        const mixpanelKey = queryData?.filterConfig.filters.find(
          (filter) => filter.key === filterKey
        )?.mixpanelKey;
        logEvent(EventEnum.SchmoozedYouScreen, 'Blurred Profile Clicked', {
          filter: mixpanelKey,
        });
        onPressSeeWhoLikesYou('locked_profile');
        return;
      }
      navigateToMatchScreen(index, item);
    },
    [logEvent, navigateToMatchScreen, onPressSeeWhoLikesYou, queryClient]
  );

  const flattenedSyData = useMemo(() => {
    if (!syGrid) return [];
    const results: SyFlatListItem[] = [];
    let gridItemCount = 0;

    syGrid.forEach((section) => {
      // Skip buckets handled in ListHeaderComponent (POKE, COMPLIMENTED)
      if (section.representsHorizontalScroll) return;

      // Add header if it's not the empty 'locked-matches' bucket
      if (section.title !== 'locked-matches') {
        results.push({
          type: 'HEADER',
          title: section.title === 'OTHER' ? 'Liked you' : section.title,
        });
      }
      // Add actual match items for the grid
      section.data.forEach((match) => {
        results.push({
          type: 'GRID_ITEM',
          match,
          isLocked: section.title === 'locked-matches',
          flattenedIndex: gridItemCount++,
        });
      });
    });
    return results;
  }, [syGrid]);

  const getItemType = useCallback((item: SyFlatListItem) => item.type, []);

  const keyExtractor = useCallback((item: SyFlatListItem, index: number) => {
    if (item.type === 'HEADER') return `header-${item.title}-${index}`;
    return item.match?.otherUserProfile.userId.toString() ?? `item-${index}`;
  }, []);

  const overrideItemLayout = useCallback(
    (layout: { span?: number; size?: number }, item: SyFlatListItem) => {
      if (item.type === 'HEADER') {
        layout.span = 2;
      }
    },
    []
  );

  const matchMakerInfoSheetRef = useRef<BottomSheetRef>(null);
  const onPressWhatsThis = useCallback(() => {
    logEvent(EventEnum.SchmoozedYou, `What's This`);
    matchMakerInfoSheetRef.current?.present();
  }, [logEvent]);

  const onOracleSuccess = useCallback(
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
  const onMatchMakerInfoPress = (
    type: 'about_me' | 'ideal_match' | 'profile'
  ) => {
    matchMakerInfoSheetRef.current?.dismiss();
    setTimeout(() => {
      if (type === 'profile') {
        navigation.navigate('Home', {
          screen: 'Meet',
          params: { source: 'match_maker_widget' },
        });
      } else {
        navigation.navigate('ProfileVoiceInput', {
          type,
          source: 'Schmoozed You',
          onSuccess: onOracleSuccess,
          matchMakerSource: 'match_maker_widget',
        });
      }
    }, 500);
  };

  const renderListItem = useCallback(
    ({ item }: { item: SyFlatListItem }) => {
      if (item.type === 'HEADER') {
        return (
          <View style={styles.sectionHeader}>
            <HeartIcon
              isFilled
              color={colors.primary.blueShadesBlue_4}
              gradientColors={['#BEECFE', '#F5FDFF']}
              size={16}
              strokeWidth={1.6}
            />
            <StyledText variant="h4">{item.title}</StyledText>
          </View>
        );
      }

      if (item.type === 'GRID_ITEM' && item.match) {
        return (
          <Pressable
            onPress={() =>
              onPressMatchItem({
                item: item.match!,
                index: item.flattenedIndex!,
                isLocked: !!item.isLocked,
              })
            }
          >
            <MatchItem
              flattenedIndex={item.flattenedIndex!}
              isLocked={!!item.isLocked}
              isOracleMatch={item.match.isOracleMatch}
              isRecentMatch={checkIfIsRecentMatch(item.match!)}
              item={item.match}
              rowIndex={Math.floor(item.flattenedIndex! / NUM_COLS)}
            />
          </Pressable>
        );
      }
      return null;
    },
    [checkIfIsRecentMatch, onPressMatchItem]
  );

  useSchmoozedYouTabVisit({
    fetchNewMatches: () => {
      if (isFetching || isRefetching) return;
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
      });
    },
  });
  const previousScrollY = useRef(0);

  const handleJSScroll = useCallback(
    (event: NativeScrollEvent) => {
      const { layoutMeasurement, contentOffset, contentSize } = event;
      const currentScrollY = contentOffset.y;
      const isScrollingDown = currentScrollY > previousScrollY.current;

      // Check if user is near the bottom (500px threshold for smooth pagination)
      const distanceFromBottom =
        contentSize.height - (layoutMeasurement.height + contentOffset.y);
      const isNearBottom = distanceFromBottom < 400;

      // Trigger pagination when scrolling down and near bottom
      // Only for users with unlimited likes - free users see locked matches
      if (
        isNearBottom &&
        isScrollingDown &&
        data?.bucketedSyMatches &&
        data?.userHasUnlimitedLikes &&
        !isPaginatingGlobalRef.current
      ) {
        for (const bucket of data.bucketedSyMatches) {
          // Skip POKE and COMPLIMENTED buckets
          if (bucket.name === 'POKE' || bucket.name === 'COMPLIMENTED') {
            continue;
          }
          // Skip if this bucket is already being paginated
          if (paginatingBucketsRef.current.has(bucket.id)) {
            continue;
          }

          const hasMoreAfter = bucket.hasMoreAfter;
          // For unlimited users, just check if more data is available
          if (hasMoreAfter) {
            // Mark this bucket as being paginated
            paginatingBucketsRef.current.add(bucket.id);

            // Trigger pagination
            isPaginatingGlobalRef.current = true;
            setIsPaginating(true);
            paginateBucket(bucket.id, 20).finally(() => {
              isPaginatingGlobalRef.current = false;
              setIsPaginating(false);
            });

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
          const filter =
            primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
          logEvent(EventEnum.UnlimitedLikesBS, 'Appeared', {
            filter,
            screen: 'Schmoozed You',
          });
        }
      }
      previousScrollY.current = currentScrollY;
    },
    [
      data?.bucketedSyMatches,
      data?.userHasUnlimitedLikes,
      hasSomeLockedMatches,
      logEvent,
      paginateBucket,
      pokeProfiles?.length,
    ]
  );

  const handleScroll = useAnimatedScrollHandler({
    onBeginDrag: (event) => {
      lastScrollYTabBar.value = Math.max(0, event.contentOffset.y);
    },
    onScroll: (event) => {
      const { contentOffset, layoutMeasurement, contentSize } = event;
      const currentScrollY = contentOffset.y;

      // 1. TabBar Visibility Logic
      if (visibilityContext) {
        const { translateY } = visibilityContext;
        const diff = currentScrollY - lastScrollYTabBar.value;
        const layoutHeight = layoutMeasurement.height;
        const contentHeight = contentSize.height;

        if (currentScrollY <= 0) {
          translateY.value = withTiming(0, { duration: 200 });
        } else if (
          contentHeight > 0 &&
          currentScrollY + layoutHeight >= contentHeight - 10
        ) {
          translateY.value = withTiming(0, { duration: 200 });
        } else if (diff > 2) {
          translateY.value = withTiming(150, { duration: 300 });
        } else if (diff < -2) {
          translateY.value = withTiming(0, { duration: 200 });
        }
        lastScrollYTabBar.value = currentScrollY;
      }

      // 2. Filter Button Width Logic (animatedWidth)
      if (textWidth > 0) {
        const diff = currentScrollY - lastScrollYTabBar.value;
        if (currentScrollY <= 0) {
          animatedWidth.value = withTiming(textWidth, { duration: 200 });
        } else if (diff > 5 && animatedWidth.value !== 0) {
          animatedWidth.value = withTiming(0, { duration: 200 });
        } else if (diff < -5 && animatedWidth.value !== textWidth) {
          animatedWidth.value = withTiming(textWidth, { duration: 200 });
        }
      }

      runOnJS(handleJSScroll)(event);
    },
  });

  const isEmptyFieldVisible = useMemo(() => {
    const emptyFields = {
      only_with_hometown: !user?.hometown,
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

  // const sendExploreNowEvent = useCallback(() => {
  //   const optionsKeyValue = {
  //     all: 'All',
  //     only_verified_profiles: 'Verified profiles',
  //     only_active_today: 'Active today',
  //     only_with_dating_intentions: 'Dating goal',
  //     only_with_prompts: 'Filled prompts',
  //     only_with_hometown: 'Hometown',
  //     // only_with_religious_belief: 'Religious belief',
  //     // only_nearby_profiles: 'Near you',
  //     // only_with_compliments: 'Compliments',
  //   };
  //   logEvent(EventEnum.SchmoozedYouEmptyfilter, 'Explore now button', {
  //     filter: optionsKeyValue[selectedChip],
  //   });
  // }, [selectedChip]);

  // const onTapExploreNow = useCallback(() => {
  //   sendExploreNowEvent();
  //   isTapExploreNow.current = true;
  //   selectTabAndGetData('all');
  //   setTimeout(() => {
  //     isTapExploreNow.current = false;
  //   }, 1000);
  // }, [selectTabAndGetData, sendExploreNowEvent]);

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
              logEvent(EventEnum.SchmoozedYouEmptyfilter, 'Add now button', {
                filter: 'Hometown',
              });
              bottomSheetRef.current?.present();
            }}
          />
        ),
      },
    };

    return emptyComponents[selectedChip]?.condition ? (
      emptyComponents[selectedChip].component
    ) : (
      <View />
    );
  }, [user?.hometown, selectedChip, logEvent]);

  // const emptyStateTitle = useMemo(() => {
  //   if (selectedChip === 'only_with_hometown') {
  //     return `There are no matches from ${
  //       user?.hometown ?? 'your area'
  //     } right now.`;
  //     // } else if (selectedChip === 'only_with_dating_intentions') {
  //     //   return `There are no matches looking for a ${
  //     //     user?.datingIntentions ?? 'specific intention'
  //     //   } right now.`;
  //     // } else if (selectedChip === 'only_with_religious_belief') {
  //     //   return `There are no matches with ${
  //     //     user?.religiousBelief ?? 'your'
  //     //   } preferences right now.`;
  //   }
  //   return 'No matches found.';
  // }, [
  //   selectedChip,
  //   // user?.datingIntentions,
  //   user?.hometown,
  //   // user?.religiousBelief,
  // ]);

  // const highlightWord = useMemo(() => {
  //   if (selectedChip === 'only_with_hometown') {
  //     return user?.hometown ?? '';
  //     // } else if (selectedChip === 'only_with_dating_intentions') {
  //     //   return user?.datingIntentions ?? '';
  //     // } else if (selectedChip === 'only_with_religious_belief') {
  //     //   return user?.religiousBelief ?? '';
  //   }
  //   return '';
  // }, [
  //   selectedChip,
  //   // user?.datingIntentions,
  //   user?.hometown,
  //   // user?.religiousBelief,
  // ]);

  // const emptyStateSubtitle = useMemo(() => {
  //   return `But ${
  //     allFilterCount > 500 ? `500+` : allFilterCount.toString()
  //   } more matches are waiting, start explore now`;
  // }, [allFilterCount]);
  /* const onNotifyPress = useCallback(()=>{

  },[])
  const onNotifyDismiss = useCallback(()=>{

  },[])*/

  const onPokeHeaderPress = useCallback(() => {
    if (!flattenedSyData?.length) return;
    const lastIndex = flattenedSyData.length - 1;

    sectionListRef.current?.scrollToIndex({
      index: lastIndex,
      animated: true,
    });
  }, [flattenedSyData]);

  const seeAllComplimentedYou = useCallback(() => {
    logEvent(EventEnum.SchmoozedYouScreen, 'View All CTA Clicked', {
      section: 'compliment',
    });
    const bucketId = syGrid?.find(
      (item) => item.title == 'COMPLIMENTED'
    )?.bucketId;
    const bucketName = syGrid?.find(
      (item) => item.title == 'COMPLIMENTED'
    )?.bucketName;
    skipOpenedEventRef.current = true;
    navigation.navigate('FilteredAllProfiles', {
      bucketId,
      filterKey: selectedChip,
      bucketName,
    });
  }, [navigation, selectedChip, syGrid, logEvent]);

  const seeAllPokedYou = useCallback(() => {
    logEvent(EventEnum.SchmoozedYouScreen, 'View All CTA Clicked', {
      section: 'poke',
    });
    const bucketId = syGrid?.find((item) => item.title == 'POKE')?.bucketId;
    const bucketName = syGrid?.find((item) => item.title == 'POKE')?.bucketName;
    skipOpenedEventRef.current = true;
    navigation.navigate('FilteredAllProfiles', {
      bucketId,
      filterKey: selectedChip,
      bucketName,
    });
  }, [navigation, selectedChip, syGrid, logEvent]);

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

  const onDismissUndoInfo = useCallback(() => {
    setIsUndoInfoModalVisible(false);
  }, []);
  const [isUndoInfoModalVisible, setIsUndoInfoModalVisible] = useState(false);

  const onPressUndoSnooze = useCallback(() => {
    logEvent(EventEnum.SchmoozedYouScreen, 'Undo Button Clicked', {
      undo_balance: totalUndosLeft,
      undo_ab_exp_variant: undoVariant,
      undo_button_state: undoProfile ? 'enabled' : 'disabled',
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.TopNavBar,
      eventName: 'Pressed on tab',
      properties: {
        screen: 'Schmoozed You',
        tab: 'Undo',
      },
    });
    if (undoProfile) {
      // if (undoVariant === 'B' && totalUndosLeft < 1) {
      //   skipOpenedEventRef.current = true;
      //   navigation.navigate('Monetization', {
      //     screen: 'Pricing',
      //     params: {
      //       groupType: 'UNDO_SNOOZE',
      //       isSwipeable: false,
      //       source: 'Schmoozed You Screen',
      //     },
      //   });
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
      const myZodiac = user?.sunsign ?? '';
      const u2Zodiac = undoProfile?.otherUserProfile?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
      logEvent(EventEnum.MatchesTab, 'Match card', {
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
        insight_section_present: noOfInsights > 0 ? 'yes' : 'no',
        no_of_interests: noOfInterests,
        user_zodiac: myZodiac || 'not visible',
        other_user_zodiac: u2Zodiac || 'not visible',
        are_zodiacs_same: areZodiacsSame,
      });
      skipOpenedEventRef.current = true;
      navigation.navigate('ReactToMatch', {
        from: 'undo_snooze',
        item: undoProfile,
        indexOfMatch: 0,
      });
    } else {
      setIsUndoInfoModalVisible(true);
    }
  }, [
    logEvent,
    incognitoStatus,
    navigation,
    totalUndosLeft,
    undoProfile,
    undoVariant,
    user?.sunsign,
  ]);

  useEffect(() => {
    if (initData?.userAppConfig) {
      const isFTUEShown =
        initData?.userAppConfig?.syAdvancedFilterFTUEShown ?? false;
      if (!isFTUEShown && showProfileListingView) {
        setShowFilterFTUENudge(true);
      }
    }
  }, [initData?.userAppConfig, showProfileListingView]);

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
                  strokeWidth={1.3}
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
                  <View>
                    <FilterIcon />
                    {activeFilterCount > 0 && <View style={styles.filterDot} />}
                  </View>
                }
                onPress={() => goToFilterScreen('top_nav')}
              />
            </View>
            <Show
              when={
                showProfileListingView ||
                selectedChip === 'only_matchmaker_profiles'
              }
            >
              <FilterList
                activeFilterCount={activeFilterCount}
                filterConfig={data?.filterConfig}
                selectedChip={selectedChip}
                setOneTimeRef={setOneTimeRef}
                setSelectedChip={setSelectedChip}
              />
            </Show>
          </View>
          <Show
            fallback={<NoSchmoozedYouMatchesLayer />}
            when={
              showProfileListingView ||
              isFetching ||
              isRefetching ||
              selectedChip === 'only_matchmaker_profiles'
            }
          >
            <Show
              fallback={renderEmptyField}
              when={!isEmptyFieldVisible || isFetching || isRefetching}
            >
              <Show
                fallback={<MatchLoadingFallback />}
                when={!isRefetching && !isFetching && data !== undefined}
              >
                <Show
                  when={syGrid.length > 0}
                  fallback={
                    selectedChip === 'only_matchmaker_profiles' ? (
                      <EmptyMatchmaker />
                    ) : (
                      <EmptyFilterData
                        // isForReacted
                        onTapEditFilter={() => goToFilterScreen('edit_filter')}
                        // highlightWord={highlightWord}
                        // subtitle={emptyStateSubtitle}
                        // title={emptyStateTitle}
                        // onTapExploreNow={onTapExploreNow}
                      />
                    )
                  }
                >
                  <AnimatedFlashList<SyFlatListItem>
                    ref={sectionListRef}
                    contentContainerStyle={styles.contentContainerStyle}
                    data={flattenedSyData}
                    getItemType={getItemType}
                    keyExtractor={keyExtractor}
                    numColumns={2}
                    overrideItemLayout={overrideItemLayout}
                    renderItem={renderListItem}
                    scrollEventThrottle={16}
                    showsVerticalScrollIndicator={false}
                    ListFooterComponent={
                      <SYListFooter
                        isPaginating={isPaginating}
                        pokeProfilesLength={pokeProfiles?.length}
                        totalSyProfiles={totalSyProfiles}
                      />
                    }
                    ListHeaderComponent={
                      <>
                        {selectedChip === 'only_matchmaker_profiles' ? (
                          <View style={styles.sectionHeader}>
                            <Pressable
                              style={styles.whatsThisWrapper}
                              onPress={onPressWhatsThis}
                            >
                              <StyledText
                                style={styles.whatsThis}
                                variant="b1-mi"
                              >
                                {'See how this works'}
                              </StyledText>
                              <ArrowIcon
                                color={colors.primary.yaleBlue}
                                size={14}
                              />
                            </Pressable>
                          </View>
                        ) : null}
                        <SYListHeader
                          hasMatches={hasMatches}
                          navigateToMatchScreen={navigateToMatchScreen}
                          seeAllComplimentedYou={seeAllComplimentedYou}
                          seeAllPokedYou={seeAllPokedYou}
                          setIncognitoOffModal={setIncognitoOffModal}
                          syGrid={syGrid}
                          totalSyProfiles={totalSyProfiles}
                          u2_pokes_count={u2_pokes_count}
                          onPokeHeaderPress={onPokeHeaderPress}
                        />
                      </>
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
        <Show when={!showFilterFTUENudge && showProfileListingView}>
          <Pressable
            style={styles.filterIconWrapper}
            onPress={() => goToFilterScreen('floating_button')}
          >
            <View
              style={[styles.filterIcon, activeFilterCount > 0 && { gap: 12 }]}
            >
              <FilterWhiteIcon />
              {activeFilterCount > 0 && (
                <View style={styles.badge}>
                  <StyledText style={styles.badgeText} variant="c1-m">
                    {activeFilterCount}
                  </StyledText>
                </View>
              )}
              <Animated.View
                style={useAnimatedStyle(() => ({
                  opacity: textWidth > 0 ? animatedWidth.value / textWidth : 1,
                  width: textWidth > 0 ? animatedWidth.value : undefined,
                  overflow: 'hidden',
                }))}
              >
                <View
                  onLayout={(event: LayoutChangeEvent) => {
                    const { width } = event.nativeEvent.layout;
                    if (width > 0 && textWidth === 0) {
                      setTextWidth(width);
                      animatedWidth.value = width;
                    }
                  }}
                >
                  <StyledText
                    ellipsizeMode="tail"
                    numberOfLines={1}
                    style={[styles.whiteText, { marginLeft: dimensions[2] }]}
                    variant="h4"
                  >
                    More filters
                  </StyledText>
                </View>
              </Animated.View>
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
      <BottomSheet ref={matchMakerInfoSheetRef}>
        <MatchMakerInfoSheet
          from="SY - Matchmaker - Tag"
          onPress={onMatchMakerInfoPress}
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
      <AdvancedFilterFTUE
        activeFilterCount={activeFilterCount}
        isVisible={showFilterFTUENudge}
        onClose={() => setShowFilterFTUENudge(false)}
        onPressAction={() => {
          setShowFilterFTUENudge(false);
          goToFilterScreen('ftue');
        }}
      />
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
