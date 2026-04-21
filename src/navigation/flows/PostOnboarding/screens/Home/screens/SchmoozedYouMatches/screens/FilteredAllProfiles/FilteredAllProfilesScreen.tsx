import {
  ActivityIndicator,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  FilterIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  MatchProfile,
  MatchUserActions,
  SyMiniViewProfile,
} from '@api/v3/matches/types';
import {
  SchmoozedYouCacheData,
  SchmoozedYouMatchesV2QueryData,
  useFetchAvailableItems,
  useFetchSyBucketData,
  useSchmoozedYouCache,
  useSchmoozedYouMatchesV2,
  useSchmoozedYouRefetch,
  useUndoProfileQuery,
  useUserDetailsQuery,
  SchmoozedYouFilterFieldFlags,
  useOracleCuratedForYouQuery,
} from '@hooks';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { MatchItem, MoreMatchesSheet, EmptyFilterData } from '../../components';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { FilterWhiteIcon } from '@components/oasis/Icon/Filter/FilterIcon';
import { defaultFilters } from '../AdvancedFiltersScreen/AdvancedFiltersScreen';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { colors, dimensions } from '@foundation';

import { AnalyticsManager, EventEnum } from '@managers';
import { FlashList, FlashListRef } from '@shopify/flash-list';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { queryClient } from '@providers';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PurchasableGroupTypes } from '@types';

const NUM_COLS = 2;

interface FilteredFlatListItem {
  match: SyMiniViewProfile;
  isLocked: boolean;
  flattenedIndex: number;
}

const FilteredAllProfilesScreen = ({ navigation, route }: Props) => {
  const { bucketId, bucketName, filterKey: passedFilterKey } = route.params;
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[14]),
  };
  const flashListRef = useRef<FlashListRef<FilteredFlatListItem>>(null);

  const moreMatchesSheetRef = useRef<BottomSheetRef>(null);
  const isGoingToReactToMatchRef = useRef(false);
  const previousScrollY = useRef(0);

  // Filter button animation logic
  const [textWidth, setTextWidth] = useState(0);
  const animatedWidth = useSharedValue(0);
  const lastAnimationTime = useRef(0);

  // Fetch user data and other required data
  const { data: user } = useUserDetailsQuery();
  const filterKey = useMemo(() => {
    return (
      passedFilterKey ??
      primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ??
      'all'
    );
  }, [passedFilterKey]);
  const { data: syData, refetch } = useSchmoozedYouMatchesV2({
    filterKey,
  });

  useSchmoozedYouRefetch({
    refetchAfterSecs: syData?.refetchAfterSecs,
    refetch,
    isEnabled: true,
  });

  const { paginateBucket } = useFetchSyBucketData();
  const [isPaginating, setIsPaginating] = useState(false);
  const { data: syCacheData } = useSchmoozedYouCache({
    select: (data) => ({
      recentMatches: data.recentMatches,
    }),
  });
  const { data: availableItems } = useFetchAvailableItems();
  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;
  const undoInfo = useUndoProfileQuery({});
  const undoProfile = undoInfo?.schmoozedYou;
  const undoVariant = undoInfo?.userVariant;
  const incognitoStatus = useMemo(() => {
    return user?.incognitoStatus ?? false;
  }, [user?.incognitoStatus]);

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

  const activeFilterCount = useMemo(() => {
    const filters = syData?.advancedFilters;
    if (!filters) return 0;
    const rules: Array<boolean> = [
      // Range-based filters
      (!!filters.minAge && filters.minAge !== defaultFilters.minAge) ||
        (!!filters.maxAge && filters.maxAge !== defaultFilters.maxAge),
      (!!filters.minHeightInches &&
        filters.minHeightInches !== defaultFilters.minHeightInches) ||
        (!!filters.maxHeightInches &&
          filters.maxHeightInches !== defaultFilters.maxHeightInches),
      // Booleans / single values
      filters.allowBeyondMaxDistance !== undefined &&
        filters.allowBeyondMaxDistance !==
          defaultFilters.allowBeyondMaxDistance,
      !!filters.maxDistanceKm &&
        filters.maxDistanceKm !== defaultFilters.maxDistanceKm,
      // Multi-select arrays
      (filters.religiousBelief?.length ?? 0) > 0,
      (filters.datingIntentions?.length ?? 0) > 0,
      (filters.smokingHabit?.length ?? 0) > 0,
      (filters.drinkingHabit?.length ?? 0) > 0,
      (filters.languages?.length ?? 0) > 0,
    ];
    return rules.filter(Boolean).length;
  }, [syData?.advancedFilters]);

  const activeFilterNames = useMemo(() => {
    const filters = syData?.advancedFilters;
    if (!filters) return '';
    const active: string[] = [];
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

    return active.join(', ');
  }, [syData?.advancedFilters]);

  const [snapshotFilters, setSnapshotFilters] = useState({
    count: activeFilterCount,
    names: activeFilterNames,
  });

  useFocusEffect(
    useCallback(() => {
      setSnapshotFilters({
        count: activeFilterCount,
        names: activeFilterNames,
      });
    }, [activeFilterCount, activeFilterNames])
  );

  const fieldFillStatus =
    queryClient.getQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField()
    );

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

  const visible_filters = useMemo(() => {
    return (
      syData?.filterConfig?.filters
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
    syData?.filterConfig?.filters,
    fieldFillStatus?.isHometownUpdated,
    hideMatchMaker,
  ]);

  const totalSyProfiles = useMemo(() => {
    return (
      syData?.bucketedSyMatches?.reduce(
        (acc, item) => acc + item.matches.length,
        0
      ) ?? 0
    );
  }, [syData?.bucketedSyMatches]);

  const showProfileListingView = useMemo(() => {
    return totalSyProfiles > 0 || activeFilterCount > 0;
  }, [activeFilterCount, totalSyProfiles]);

  const commonMixpanelProperties = useMemo(
    () => ({
      has_unlimited_likes: hasUnlimitedLikes ? 'yes' : 'no',
      has_advanced_filters: hasAdvancedFilters ? 'yes' : 'no',
      is_filter_button_visible: showProfileListingView ? 'yes' : 'no',
      visible_filters,
      default_filters_count: snapshotFilters.count,
      default_filters: snapshotFilters.names,
    }),
    [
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

  const goToFilterScreen = useCallback(
    (type: 'ftue' | 'floating_button' | 'top_nav' | 'edit_filter') => {
      logEvent(EventEnum.SchmoozedYouScreen, 'Preferences screen', {
        type,
      });
      navigation.navigate('AdvancedFilters', {
        source: type,
      });
    },
    [logEvent, navigation]
  );

  const recentMatches = useMemo(() => {
    if (!syCacheData?.recentMatches) return [];
    return syCacheData.recentMatches;
  }, [syCacheData?.recentMatches]);

  const checkIfIsRecentMatch = useCallback(
    (match: SyMiniViewProfile) => {
      const isRecentMatch = recentMatches.some(
        (item) => item.otherUserProfile.userId === match.otherUserProfile.userId
      );
      return isRecentMatch;
    },
    [recentMatches]
  );

  const onPressBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const bucket = useMemo(() => {
    return syData?.bucketedSyMatches.find((b) => b.id === bucketId);
  }, [syData, bucketId]);

  const flattenedSyData = useMemo(() => {
    if (!bucket) return [] as FilteredFlatListItem[];

    const userHasUnlimitedLikes = syData?.userHasUnlimitedLikes ?? false;
    const unlockedCount = userHasUnlimitedLikes
      ? bucket.matches.length
      : bucket.unlockedLimit;

    const unlocked = bucket.matches.slice(0, unlockedCount);
    const locked = bucket.matches.slice(
      unlockedCount,
      unlockedCount + (userHasUnlimitedLikes ? 0 : 2)
    );

    const results: FilteredFlatListItem[] = [];
    unlocked.forEach((match, index) => {
      results.push({
        match,
        isLocked: false,
        flattenedIndex: index,
      });
    });

    locked.forEach((match, index) => {
      results.push({
        match,
        isLocked: true,
        flattenedIndex: unlocked.length + index,
      });
    });

    return results;
  }, [bucket, syData?.userHasUnlimitedLikes]);

  const calculateNextNMatches = useCallback(
    (currentIndex: number) => {
      if (!bucket) return [];
      const nextMatches: number[] = [];
      const allProfiles = bucket.matches;
      const startIndex = Math.max(0, currentIndex);
      const endIndex = Math.min(allProfiles.length, startIndex + 10);
      for (let i = startIndex; i < endIndex; i++) {
        nextMatches.push(allProfiles[i].otherUserProfile.userId);
      }
      return nextMatches;
    },
    [bucket]
  );

  const navigateToMatchScreen = useCallback(
    (index: number, item?: SyMiniViewProfile) => {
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

      const actionByActions = (matchUserActions: MatchUserActions) => {
        if (matchUserActions.compliments.length > 0) return 'Complimented';
        if (matchUserActions.isSuperliked) return 'Supervibed';
        if (matchUserActions.pokeNote) return 'Poked';
        return 'Liked';
      };

      const action = actionByActions(item.matchUserActions);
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
      // const noOfInterests = 0;
      const myZodiac = user?.sunsign ?? '';
      const u2Zodiac = '';
      const areZodiacsSame = 'NA';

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
        // expiration_time: item.pokeSuggestionMeta?.fomoTimerRemainingSeconds,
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
        // interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
        // no_of_interests: noOfInterests,
        user_zodiac: myZodiac || 'not visible',
        other_user_zodiac: u2Zodiac || 'not visible',
        are_zodiacs_same: areZodiacsSame,
      });
      isGoingToReactToMatchRef.current = true;

      navigation.navigate('ReactToMatch', {
        item: item as unknown as MatchProfile,
        indexOfMatch: index,
      });
    },
    [
      calculateNextNMatches,
      checkIfIsRecentMatch,
      user?.sunsign,
      logEvent,
      incognitoStatus,
      totalUndosLeft,
      undoVariant,
      undoProfile,
      navigation,
    ]
  );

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
      moreMatchesSheetRef.current?.close();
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
      if (from === 'more_matches') {
        logEvent(EventEnum.UnlimitedLikesBS, 'Clicked', {
          from,
          filter: bucketName,
          screen: 'Filtered All Profiles Screen',
          pending_matches,
        });
      }
      moreMatchesSheetRef.current?.close();
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'SY_UNLIMITED_LIKES',
          source: 'blurred-locked profiles',
          onSuccess: onPaymentSuccess,
          isSwipeable: true,
        },
      });
    },
    [bucketName, logEvent, navigation, onPaymentSuccess]
  );

  const onPressMatchItem = useCallback(
    ({
      item,
      index,
      isLocked,
    }: {
      item: SyMiniViewProfile;
      index: number;
      isLocked: boolean;
    }) => {
      if (isLocked) {
        logEvent(EventEnum.SchmoozedYouScreen, 'Blurred Profile Clicked', {
          filter: filterKey,
          chip: filterKey,
          section: bucketName,
          default_filters_count: activeFilterCount,
        });
        onPressSeeWhoLikesYou('locked_profile');
        return;
      }
      navigateToMatchScreen(index, item);
    },
    [
      activeFilterCount,
      bucketName,
      filterKey,
      logEvent,
      navigateToMatchScreen,
      onPressSeeWhoLikesYou,
    ]
  );

  const renderListItem = useCallback(
    ({ item }: { item: FilteredFlatListItem }) => {
      const { match, isLocked, flattenedIndex } = item;

      return (
        <Pressable
          key={match.otherUserProfile.userId}
          onPress={() => {
            onPressMatchItem({
              index: flattenedIndex,
              isLocked,
              item: match,
            });
          }}
        >
          <MatchItem
            flattenedIndex={flattenedIndex}
            isLocked={isLocked}
            isRecentMatch={checkIfIsRecentMatch(match)}
            item={match}
            rowIndex={Math.floor(flattenedIndex / NUM_COLS)}
            showOtherInfoList={bucketName === 'POKE'}
          />
        </Pressable>
      );
    },
    [bucketName, checkIfIsRecentMatch, onPressMatchItem]
  );

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const currentScrollY = contentOffset.y;
    const isScrollingDown = currentScrollY > previousScrollY.current;
    const isNearBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 400;

    if (
      isNearBottom &&
      isScrollingDown &&
      bucket?.hasMoreAfter &&
      syData?.userHasUnlimitedLikes &&
      !isPaginating
    ) {
      setIsPaginating(true);
      paginateBucket(bucketId, 20).finally(() => {
        setIsPaginating(false);
      });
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

  const onMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const isAtBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 20;

    const hasSomeLockedMatches = flattenedSyData.some((item) => item.isLocked);

    if (isAtBottom && hasSomeLockedMatches) {
      moreMatchesSheetRef.current?.present();
      logEvent(EventEnum.UnlimitedLikesBS, 'Appeared', {
        filter: bucketName,
        screen: 'Filtered All Profiles Screen',
      });
    }
  };

  const screenTitle = useMemo(() => {
    return bucketName === 'POKE'
      ? 'Poked you'
      : bucketName === 'COMPLIMENTED'
      ? 'Complimented you'
      : bucketName;
  }, [bucketName]);

  return (
    <>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.primary.yaleBlue}
                strokeWidth={2}
              />
            }
            onPress={onPressBack}
          />
          <StyledText style={{ flex: 1 }} variant="h3">
            {screenTitle}
          </StyledText>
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
          when={flattenedSyData.length > 0}
          fallback={
            <EmptyFilterData
              onTapEditFilter={() => goToFilterScreen('edit_filter')}
            />
          }
        >
          <FlashList<FilteredFlatListItem>
            ref={flashListRef}
            contentContainerStyle={styles.contentContainerStyle}
            data={flattenedSyData}
            numColumns={NUM_COLS}
            renderItem={renderListItem}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              isPaginating ? (
                <View style={{ marginVertical: dimensions[4] }}>
                  <ActivityIndicator
                    color={colors.primary.yaleBlue}
                    size="large"
                  />
                </View>
              ) : null
            }
            keyExtractor={(item) =>
              (item?.match?.otherUserProfile?.userId ?? 0).toString()
            }
            onMomentumScrollEnd={onMomentumScrollEnd}
            onScroll={handleScroll}
          />
        </Show>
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
      </ScreenFrame>
      <BottomSheet ref={moreMatchesSheetRef}>
        <MoreMatchesSheet
          onPressSeeWhoLikesYou={() => onPressSeeWhoLikesYou('more_matches')}
        />
      </BottomSheet>
    </>
  );
};

export default FilteredAllProfilesScreen;
