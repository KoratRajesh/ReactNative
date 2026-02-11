import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  ScreenFrame,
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
  useUndoProfileQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useMemo, useRef, useState } from 'react';
import { MatchItem, MoreMatchesSheet } from '../../components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { colors, dimensions } from '@foundation';

import { AnalyticsManager, EventEnum } from '@managers';
import { FlashList } from '@shopify/flash-list';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { queryClient } from '@providers';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NUM_COLS = 2;

interface FilteredFlatListItem {
  match: SyMiniViewProfile;
  isLocked: boolean;
  flattenedIndex: number;
}

const FilteredAllProfilesScreen = ({ navigation, route }: Props) => {
  const { bucketId, bucketName } = route.params;
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[14]),
  };
  const flashListRef = useRef<FlashList<FilteredFlatListItem>>(null);
  const moreMatchesSheetRef = useRef<BottomSheetRef>(null);
  const isGoingToReactToMatchRef = useRef(false);
  const previousScrollY = useRef(0);

  // Fetch user data and other required data
  const { data: user } = useUserDetailsQuery();
  const { data: syData } = useSchmoozedYouMatchesV2();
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
      const noOfInterests = 0;
      const myZodiac = user?.sunsign ?? '';
      const u2Zodiac = '';
      const areZodiacsSame = 'NA';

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
          interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
          no_of_interests: noOfInterests,
          user_zodiac: myZodiac || 'not visible',
          other_user_zodiac: u2Zodiac || 'not visible',
          are_zodiacs_same: areZodiacsSame,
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
      totalUndosLeft,
      undoProfile,
      undoVariant,
    ]
  );

  const onPaymentSuccess = useCallback(() => {
    //
  }, []);

  const onPressSeeWhoLikesYou = useCallback(
    (from: 'locked_profile' | 'more_matches') => {
      moreMatchesSheetRef.current?.close();
      AnalyticsManager.logEvent({
        eventType: EventEnum.UnlimitedLikesBS,
        eventName: 'Clicked',
        properties: {
          from,
          filter: bucketName,
          screen: 'Filtered All Profiles Screen',
          pending_matches: 0, //TODO:
        },
      });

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
    [bucketName, navigation, onPaymentSuccess]
  );

  const onPressMatchItem = useCallback(
    ({
      item,
      index,
      isLocked,
    }: {
      item: SyMiniViewProfile | MatchProfile;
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
      navigateToMatchScreen(index, item as SyMiniViewProfile);
    },
    [navigateToMatchScreen, onPressSeeWhoLikesYou]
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
      AnalyticsManager.logEvent({
        eventType: EventEnum.UnlimitedLikesBS,
        eventName: 'Appeared',
        properties: {
          filter: bucketName,
          screen: 'Filtered All Profiles Screen',
        },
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
          <StyledText variant="h3">{screenTitle}</StyledText>
        </View>
        <FlashList<FilteredFlatListItem>
          ref={flashListRef}
          contentContainerStyle={styles.contentContainerStyle}
          data={flattenedSyData}
          estimatedItemSize={250}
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
