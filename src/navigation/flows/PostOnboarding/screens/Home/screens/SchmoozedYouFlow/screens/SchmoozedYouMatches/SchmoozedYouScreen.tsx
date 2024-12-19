import { useCallback, useContext, useMemo, useState } from 'react';
import { Modal, Pressable, SectionList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Show, StyledText } from '@components';
import { dimensions } from '@foundation';
import {
  useReactedMatchesCache,
  useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import type { Props } from './types';

import {
  Header,
  IncognitoInfoCard,
  MatchItem,
  MoreMatchesCard,
  NoSchmoozedYouMatchesLayer,
  PauseModeContent,
} from './components';

import { MatchProfile } from '@api/v3/matches/types';
import { IncognitoOffModal } from '@navigation/flows/PostOnboarding/components';
import { MatchReaction } from '@types';
import FirstMatchTip from './components/FirstMatchTip';
import {
  IncognitoModalProvider,
  IncognitoModalSetterContext,
  IncognitoModalValueContext,
} from './providers';
import styles from './sstyles';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import useSchmoozedYouCache, {
  SchmoozedYouCacheData,
} from './useSchmoozedYouCache';
import { getGridMatches } from './utils';

const MATCHES_PER_PAGE = 12;
const NUM_COLS = 2;
const COMPLIMENT_SLOTS = 4;

const hasMatchId = (
  matchSet: Set<{ matchId: number; reaction: MatchReaction }>,
  targetMatchId: number
): boolean => {
  if (!matchSet) return false;
  return [...matchSet].some(({ matchId }) => matchId === targetMatchId);
};

const SchmoozedYouScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [totalMatchesCount, setTotalMatchesCount] = useState(0);

  const { data, isRefetching } = useSchmoozedYouMatchesV2();
  const { data: recentMatchesData } = useSchmoozedYouCache({
    select: (data) => data.recentMatches,
  });

  const { data: reactedMatchesCache } = useReactedMatchesCache({});

  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const incognitoModalState = useContext(IncognitoModalValueContext);
  const setIncognitoModalState = useContext(IncognitoModalSetterContext);

  const hasMatches = useMemo(() => {
    if (!data) return false;
    return data.bucketedSyMatches.some((bucket) => bucket.matches.length > 0);
  }, [data]);

  const recentMatches = useMemo(() => {
    if (!recentMatchesData) return [];
    return recentMatchesData;
  }, [recentMatchesData]);

  const matchList = useMemo(() => {
    if (!data) return [];

    const uniqueMatches = new Set();
    const result: MatchProfile[] = [];

    const { data: topMatches, totalMatchesCount } = getGridMatches(
      data.bucketedSyMatches,
      MATCHES_PER_PAGE
    );
    setTotalMatchesCount(totalMatchesCount);

    topMatches.forEach((match) => {
      const identifier = match.otherUserProfile.userId;

      // If match is already processed or has been reacted to, skip it
      const isAlreadyProcessed = uniqueMatches.has(identifier);
      const isReactedMatch = reactedMatchesCache
        ? hasMatchId(reactedMatchesCache.schmoozedYouMatches, identifier) ||
          hasMatchId(reactedMatchesCache.pendingMatchScmYouRec, identifier)
        : false;

      if (!isAlreadyProcessed && !isReactedMatch) {
        uniqueMatches.add(identifier);
        result.push(match);
      }
    });

    return result;
  }, [data, reactedMatchesCache]);

  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const goToProfileScreen = useCallback(() => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  }, [navigation]);

  const goToSettingsScreen = useCallback(() => {
    navigation.navigate('Settings', { scrollToPauseAccount: false });
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Preferences screen',
    });
  }, [navigation]);

  const navigateToMatchScreen = useCallback(
    (index: number, item?: MatchProfile) => {
      if (!item || index < 0) return;

      navigation.navigate('ReactToMatch', {
        item,
        indexOfMatch: index,
      });
      const action =
        item.matchUserActions.compliments.length > 0
          ? 'Complimented'
          : item.matchUserActions.isSuperliked
          ? 'Supervibed'
          : 'Liked';
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Match card',
        properties: {
          index_of_match: index,
          screen: 'SchmoozedYou',
          other_user_id: item.otherUserProfile.userId,
          action,
        },
      });
    },
    [navigation]
  );

  const renderFooter = () => {
    if (totalMatchesCount > MATCHES_PER_PAGE) {
      return <MoreMatchesCard />;
    } else return null;
  };

  const renderSection = useCallback(
    ({ section, index }) => {
      if (index % NUM_COLS !== 0) return null;

      const items: JSX.Element[] = [];

      for (let i = index; i < NUM_COLS + index; i++) {
        if (i >= section.data.length) break;
        items.push(
          <Pressable
            disabled={isRefetching}
            onPress={() => navigateToMatchScreen(index, section.data[i])}
          >
            <MatchItem
              isFetching={isRefetching}
              item={section.data[i]}
              isRecentMatch={recentMatches
                .map((match) => match.otherUserProfile.userId)
                .includes(section.data[i].otherUserProfile.userId)}
            />
          </Pressable>
        );
      }

      return <View style={styles.sectionContainer}>{items}</View>;
    },
    [isRefetching, navigateToMatchScreen, recentMatches]
  );
  const dataToRender = useMemo(() => {
    const compliments: MatchProfile[] = [];
    const superliked: MatchProfile[] = [];
    const others: MatchProfile[] = [];

    // Classify the matchList into categories
    matchList.forEach((item) => {
      if (item.matchUserActions.compliments.length > 0) {
        compliments.push(item);
      } else if (item.matchUserActions.isSuperliked) {
        superliked.push(item);
      } else {
        others.push(item);
      }
    });

    // Calculate how much space is left for the rest of the matches
    const totalItems =
      compliments.length + superliked.length + recentMatches.length;
    const remainingSlots = MATCHES_PER_PAGE - totalItems;

    let finalList = [
      ...compliments.slice(0, COMPLIMENT_SLOTS), // Compliments with a cap
      ...superliked,
      ...recentMatches,
      ...others.slice(0, remainingSlots), // Fill remaining slots with others
    ];

    // If the final list is less than MATCHES_PER_PAGE, add more compliments
    if (finalList.length < MATCHES_PER_PAGE) {
      const remainingCompliments = compliments.slice(
        COMPLIMENT_SLOTS,
        COMPLIMENT_SLOTS + (MATCHES_PER_PAGE - finalList.length)
      );
      finalList = [...finalList, ...remainingCompliments];
    }

    // Update the query client cache with new gridItems
    queryClient.setQueryData<SchmoozedYouCacheData>(
      QueryKeyGenerator.SchmoozedYouCache(),
      (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          gridItems: new Set(
            finalList.map((item) => item.otherUserProfile.userId)
          ),
        };
      }
    );

    return finalList;
  }, [matchList, queryClient, recentMatches]);

  const sections = useMemo(() => {
    // Recreate the compliments and others arrays based on dataToRender
    const compliments: MatchProfile[] = [];
    const others: MatchProfile[] = [];

    dataToRender.forEach((item) => {
      if (item.matchUserActions.compliments.length > 0) {
        compliments.push(item);
      } else {
        others.push(item);
      }
    });
    const results: { title: string; data: MatchProfile[] }[] = [];

    if (compliments.length > 0) {
      results.push({
        title: 'Complimented you',
        data: compliments,
      });
    }

    if (others.length > 0) {
      results.push({
        title: 'Liked you',
        data: others,
      });
    }

    return results;
  }, [dataToRender]);

  const hasCrushMatches = useMemo(() => {
    if (!data || !data.bucketedSyMatches.length) return false;
    const firstMatch = data.bucketedSyMatches[0].matches[0];
    if (!firstMatch) return false;
    return !!firstMatch.inviteYourCrushDetails;
  }, [data]);

  const renderSectionHeader = useCallback(
    ({ section: { title } }) => (
      <StyledText style={styles.sectionHeader} variant="h4">
        {title}
      </StyledText>
    ),
    []
  );
  return (
    <>
      <View style={[styles.wrapper, wrapperStyle]}>
        <Header
          goToProfileScreen={goToProfileScreen}
          goToSettingsScreen={goToSettingsScreen}
        />
        <Show when={!!data}>
          <Show fallback={<NoSchmoozedYouMatchesLayer />} when={hasMatches}>
            <>
              <SectionList
                ListFooterComponent={renderFooter}
                contentContainerStyle={{ paddingHorizontal: 12 }}
                keyExtractor={(item) => item.matchDetails.chatroomId}
                renderItem={renderSection}
                renderSectionHeader={renderSectionHeader}
                sections={sections}
                showsVerticalScrollIndicator={false}
                stickySectionHeadersEnabled={false}
                ListHeaderComponent={
                  <Show when={!!incognitoStatus}>
                    <IncognitoInfoCard />
                  </Show>
                }
              />
              <View style={styles.firstMatchTipWrapper}>
                <FirstMatchTip />
              </View>
            </>
          </Show>
        </Show>
        <Show when={!hasCrushMatches}>
          <PauseModeContent />
        </Show>
      </View>
      <Modal transparent animationType="fade" visible={incognitoModalState}>
        <IncognitoOffModal
          onClose={() => {
            if (setIncognitoModalState) {
              setIncognitoModalState(false);
            }
          }}
        />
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
