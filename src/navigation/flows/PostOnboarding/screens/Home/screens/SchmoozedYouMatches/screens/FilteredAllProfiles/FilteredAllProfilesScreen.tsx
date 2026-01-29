import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { MatchItem } from '../../components';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  SectionList,
  View,
} from 'react-native';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';
import { JSX, useCallback, useMemo, useRef } from 'react';
import { MoreMatchesSheet } from '../../components';
import {
  SchmoozedYouCacheData,
  SchmoozedYouMatchesV2QueryData,
  useFetchAvailableItems,
  useSchmoozedYouCache,
  useUndoProfileQuery,
  useUserDetailsQuery,
} from '@hooks';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { AnalyticsManager, EventEnum } from '@managers';
import { MatchProfile } from '@api/v3/matches/types';

const NUM_COLS = 2;
const FilteredAllProfilesScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[14]),
  };
  const sectionListRef = useRef<SectionList>(null);
  const moreMatchesSheetRef = useRef<BottomSheetRef>(null);
  const isGoingToReactToMatchRef = useRef(false);
  const previousScrollY = useRef(0);

  // Fetch user data and other required data
  const { data: user } = useUserDetailsQuery();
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
    (match: MatchProfile) => {
      const isRecentMatch = recentMatches.some(
        (item) => item.otherUserProfile.userId === match.otherUserProfile.userId
      );
      return isRecentMatch;
    },
    [recentMatches]
  );

  // const onPressProfile = () => {
  //   console.log('====> onPressProfile');
  //   if (navigation.canGoBack()) {
  //     navigation.goBack();
  //   }
  // };

  const onPressBack = () => {
    console.log('====> onPressProfile');
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const profiles = useMemo(
    () => route?.params?.profiles ?? [],
    [route?.params?.profiles]
  );
  const syGrid = useMemo(
    () => (profiles.length > 0 ? [{ data: profiles, startIndex: 0 }] : []),
    [profiles]
  );

  const calculateNextNMatches = useCallback(
    (currentIndex: number) => {
      const nextMatches: number[] = [];
      const allProfiles = profiles;
      const startIndex = Math.max(0, currentIndex);
      const endIndex = Math.min(allProfiles.length, startIndex + 10);
      for (let i = startIndex; i < endIndex; i++) {
        nextMatches.push(allProfiles[i].otherUserProfile.userId);
      }
      return nextMatches;
    },
    [profiles]
  );

  const hasSomeLockedMatches = useMemo(() => {
    if (!syGrid) return false;
    return syGrid.some((section) => section.title === 'locked-matches');
  }, [syGrid]);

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
      totalUndosLeft,
      undoProfile,
      undoVariant,
    ]
  );

  const renderSection = useCallback(
    ({ section, index }) => {
      const items: JSX.Element[] = [];
      if (index % NUM_COLS !== 0) return null;
      const sectionStartIndex = section.startIndex || 0; // Precomputed start index of the section

      for (let i = index; i < NUM_COLS + index; i++) {
        if (i >= section.data.length) break;
        const flattenedIndex = sectionStartIndex + i;
        const isLocked = section.title === 'locked-matches';
        items.push(
          <Pressable
            onPress={() => {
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
                moreMatchesSheetRef.current?.present();
                return;
              }
              navigateToMatchScreen(flattenedIndex, section.data[i]);
            }}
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
      return <View style={styles.sectionContainer}>{items}</View>;
    },
    [checkIfIsRecentMatch, navigateToMatchScreen]
  );
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const currentScrollY = contentOffset.y;
    const isScrollingDown = currentScrollY > previousScrollY.current;
    const isAtBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 20; // Buffer of 20px
    if (isAtBottom && hasSomeLockedMatches && isScrollingDown) {
      if (syGrid.length > 0) {
        moreMatchesSheetRef.current?.present();
      }
    }
    previousScrollY.current = currentScrollY;
  };

  return (
    <>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.typography.vampireBlack}
                strokeWidth={2}
              />
            }
            onPress={onPressBack}
          />
          <OutlinedText>Filter your likes</OutlinedText>
        </View>
        <SectionList
          ref={sectionListRef}
          renderItem={renderSection}
          scrollEventThrottle={16}
          sections={syGrid}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          keyExtractor={(item) =>
            (item?.otherUserProfile?.userId ?? 0).toString()
          }
          onScroll={handleScroll}
        />
      </ScreenFrame>
      <BottomSheet ref={moreMatchesSheetRef}>
        <MoreMatchesSheet />
      </BottomSheet>
    </>
  );
};

export default FilteredAllProfilesScreen;
