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
  UndoIcon,
} from '@components';
import {
  AdvancedFilterFTUE,
  ComplimentSection,
  EmptyFilterData,
  EmptyHometown,
  FilterList,
  IncognitoModeOffNudgeCard,
  MatchItem,
  MatchLoadingFallback,
  MoreMatchesSheet,
  NoSchmoozedYouMatchesLayer,
  PauseModeContent,
  PokeHeader,
  TooltipUndoTips,
} from './components';
import { IncognitoModalProvider } from './providers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  ActivityIndicator,
  LayoutChangeEvent,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { PokedYou, ToPoke } from './components/PokeSection';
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
import { FlashList } from '@shopify/flash-list';
import FastImage from '@d11/react-native-fast-image';
import { HeaderProfileButton } from '../../components';
import { HometownSheet } from '../../../UserProfile/screens/UserProfileEdit/components/Fields/Hometown/components';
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
import { PurchasableGroupTypes } from '@types';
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

type SyFlatListItem = {
  type: 'HEADER' | 'GRID_ITEM';
  title?: string;
  match?: MatchProfile;
  isLocked?: boolean;
  flattenedIndex?: number;
};
const SchmoozedYouScreen = ({ navigation }: Props) => {
  const [showFilterFTUENudge, setShowFilterFTUENudge] = useState(false);
  useEffect(() => {
    const searchKey = primitiveStorage.getString(
      MetaInfoStorageKeys.SYAdvancedFilterFTUEShown
    );
    if (!searchKey) {
      setShowFilterFTUENudge(true);
    }
  }, []);
  const { data: pokeProfilesData } = useToPokeProfiles();
  const { data: initData } = useFetchInitData();
  const { mutate: initMutate } = useInitDataMutation();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  const sectionListRef = useRef<FlashList<SyFlatListItem>>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]), zIndex: 1 };
  const moreMatchesSheetRef = useRef<BottomSheetRef>(null);
  const setOneTimeRef = useRef(false);
  const [selectedChip, setSelectedChip] = useState<string>('all');
  // const [isFilterSwitching, setIsFilterSwitching] = useState(false);
  // const filterSwitchTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [isPaginating, setIsPaginating] = useState(false);
  const queryClient = useQueryClient();
  const { toggleFilter, paginateBucket } = useFetchSyBucketData();
  const paginatingBucketsRef = useRef<Set<number>>(new Set());
  const isPaginatingGlobalRef = useRef(false);
  const { data, isRefetching, isFetching, refetch } = useSchmoozedYouMatchesV2({
    filterKey: selectedChip,
  });

  // Filter button animation logic
  const [textWidth, setTextWidth] = useState(0);
  const animatedWidth = useSharedValue(0);
  const lastAnimationTime = useRef(0);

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

  const isTapExploreNow = useRef(false);
  const { data: syCacheData } = useSchmoozedYouCache({
    select: (data) => ({
      recentMatches: data.recentMatches,
      profileVisitSet: data.profileVisitSet,
      hasUserDismissedReactionNudge: data.hasUserDismissedReactionNudge,
    }),
  });

  const isGoingToReactToMatchRef = useRef(false);
  const activeFilterCount = useMemo(() => {
    const filters = data?.advancedFilters;
    if (!filters) return 0;
    const rules: Array<boolean> = [
      // Range-based filters
      filters.minAge !== defaultFilters.minAge ||
        filters.maxAge !== defaultFilters.maxAge,
      filters.minHeightInches !== defaultFilters.minHeightInches ||
        filters.maxHeightInches !== defaultFilters.maxHeightInches,
      // Booleans / single values
      filters.allowBeyondMaxDistance !== defaultFilters.allowBeyondMaxDistance,
      filters.maxDistanceKm !== defaultFilters.maxDistanceKm,
      // Multi-select arrays
      filters.religiousBelief?.length > 0,
      filters.datingIntentions?.length > 0,
      filters.smokingHabit?.length > 0,
      filters.drinkingHabit?.length > 0,
      filters.languages?.length > 0,
    ];
    return rules.filter(Boolean).length;
  }, [data?.advancedFilters]);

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

  const isUpdatedField = useMemo(
    () => ({
      only_with_hometown: fieldFillStatus?.isHometownUpdated ?? false,
    }),
    [fieldFillStatus?.isHometownUpdated]
  );
  const hasMatches = useMemo(() => {
    if (!syGrid) return false;

    const hasMatchesInGrid = syGrid?.some((section) => section.data.length > 0);
    const hasAnyMatches =
      (data?.filterConfig?.filters?.find((filter) => filter.key === 'all')
        ?.count ?? 0) > 0;
    const showEmptyState = isUpdatedField[selectedChip] ?? false;
    if (
      !hasMatchesInGrid &&
      hasAnyMatches &&
      !showEmptyState &&
      !isTapExploreNow.current
    ) {
      setSelectedChip('all');
      toggleFilter('all');
    }
    return hasAnyMatches;
  }, [
    data?.filterConfig?.filters,
    isUpdatedField,
    selectedChip,
    syGrid,
    toggleFilter,
  ]);

  const showProfileListingView = useMemo(() => {
    return hasMatches || activeFilterCount > 0;
  }, [activeFilterCount, hasMatches]);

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
      setSelectedChip('all');
      toggleFilter('all');
    }
  }, [
    fieldFillStatus?.isHometownChange,
    hasMatches,
    queryClient,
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

  const goToProfileScreen = useCallback(() => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  }, [navigation]);

  const goToFilterScreen = useCallback(
    (from: 'FTUE' | 'FAB' | 'TOP_BAR' | 'EMPTY_FILTER') => {
      console.log('from', from);
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Preferences screen',
      });
      navigation.navigate('AdvancedFilters');
    },
    [navigation]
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
        item: item as unknown as MatchProfile,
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
      const filter =
        primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
      moreMatchesSheetRef.current?.close();
      AnalyticsManager.logEvent({
        eventType: EventEnum.UnlimitedLikesBS,
        eventName: 'Clicked',
        properties: {
          from,
          filter,
          screen: 'Schmoozed You',
          pending_matches: 0, //TODO:
        },
      });
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'SY_UNLIMITED_LIKES',
          source: 'blurred-locked profiles',
          onSuccess: onPaymentSuccess,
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
        const filterKey =
          primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
        const queryData =
          queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
            QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey)
          );
        const mixpanelKey = queryData?.filterConfig.filters.find(
          (filter) => filter.key === filterKey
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

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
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
        AnalyticsManager.logEvent({
          eventType: EventEnum.UnlimitedLikesBS,
          eventName: 'Appeared',
          properties: {
            filter,
            screen: 'Schmoozed You',
          },
        });
      }
    }

    const now = Date.now();
    const timeSinceLastAnimation = now - lastAnimationTime.current;
    if (timeSinceLastAnimation >= 100 && textWidth > 0) {
      const delta = currentScrollY - previousScrollY.current;
      if (currentScrollY <= 0) {
        animatedWidth.value = withTiming(textWidth, { duration: 200 });
        lastAnimationTime.current = now;
      } else if (delta > 5 && animatedWidth.value !== 0) {
        animatedWidth.value = withTiming(0, { duration: 200 });
        lastAnimationTime.current = now;
      } else if (delta < -5 && animatedWidth.value !== textWidth) {
        animatedWidth.value = withTiming(textWidth, { duration: 200 });
        lastAnimationTime.current = now;
      }
    }
    previousScrollY.current = currentScrollY;
  };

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

  // const onUpdateReligiousBelief = useCallback(() => {
  //   updateFetchingState(
  //     'isReligiousBeliefFetching',
  //     'only_with_religious_belief'
  //   );
  // }, [updateFetchingState]);

  // const onUpdateDatingIntentions = useCallback(() => {
  //   updateFetchingState(
  //     'isDatingIntentionsFetching',
  //     'only_with_dating_intentions'
  //   );
  // }, [updateFetchingState]);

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
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.SchmoozedYouEmptyfilter,
  //     eventName: 'Explore now button',
  //     properties: {
  //       filter: optionsKeyValue[selectedChip],
  //     },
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
      // only_with_religious_belief: {
      //   condition: !user?.religiousBelief,
      //   component: <EmptyReligiousBelief onSuccess={onUpdateReligiousBelief} />,
      // },
      // only_with_dating_intentions: {
      //   condition: !user?.datingIntentions,
      //   component: <EmptyDatingGoals onSuccess={onUpdateDatingIntentions} />,
      // },
    };

    return emptyComponents[selectedChip]?.condition ? (
      emptyComponents[selectedChip].component
    ) : (
      <View />
    );
  }, [
    user?.hometown,
    // user?.religiousBelief,
    // user?.datingIntentions,
    // onUpdateReligiousBelief,
    // onUpdateDatingIntentions,
    selectedChip,
  ]);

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
    const bucketId = syGrid?.find(
      (item) => item.title == 'COMPLIMENTED'
    )?.bucketId;
    const bucketName = syGrid?.find(
      (item) => item.title == 'COMPLIMENTED'
    )?.bucketName;
    navigation.navigate('FilteredAllProfiles', {
      bucketId,
      bucketName,
    });
  }, [navigation, syGrid]);

  const seeAllPokedYou = useCallback(() => {
    const bucketId = syGrid?.find((item) => item.title == 'POKE')?.bucketId;
    const bucketName = syGrid?.find((item) => item.title == 'POKE')?.bucketName;
    navigation.navigate('FilteredAllProfiles', {
      bucketId,
      bucketName,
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
                  <View>
                    <FilterIcon />
                    {activeFilterCount > 0 && <View style={styles.filterDot} />}
                  </View>
                }
                onPress={() => goToFilterScreen('TOP_BAR')}
              />
            </View>
            <Show when={showProfileListingView}>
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
            when={showProfileListingView}
          >
            <Show fallback={renderEmptyField} when={!isEmptyFieldVisible}>
              <Show
                fallback={<MatchLoadingFallback />}
                when={!isRefetching && !isFetching && data !== undefined}
              >
                <Show
                  when={syGrid.length > 0}
                  fallback={
                    <EmptyFilterData
                      // isForReacted
                      onTapEditFilter={() => goToFilterScreen('EMPTY_FILTER')}
                      // highlightWord={highlightWord}
                      // subtitle={emptyStateSubtitle}
                      // title={emptyStateTitle}
                      // onTapExploreNow={onTapExploreNow}
                    />
                  }
                >
                  <FlashList<SyFlatListItem>
                    ref={sectionListRef}
                    contentContainerStyle={styles.contentContainerStyle}
                    data={flattenedSyData}
                    estimatedItemSize={250}
                    getItemType={getItemType}
                    keyExtractor={keyExtractor}
                    numColumns={2}
                    overrideItemLayout={overrideItemLayout}
                    renderItem={renderListItem}
                    scrollEventThrottle={16}
                    showsVerticalScrollIndicator={false}
                    ListFooterComponent={
                      <>
                        {isPaginating ? (
                          <View style={styles.paginationLoader}>
                            <ActivityIndicator
                              color={colors.primary.yaleBlue}
                              size="large"
                            />
                          </View>
                        ) : null}
                        {pokeProfiles?.length ? (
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
                        ) : null}
                      </>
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
            onPress={() => goToFilterScreen('FAB')}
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
                    Advanced filter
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
        isVisible={showProfileListingView ? showFilterFTUENudge : false}
        onClose={() => setShowFilterFTUENudge(false)}
        onPressAction={() => {
          setShowFilterFTUENudge(false);
          goToFilterScreen('FTUE');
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
