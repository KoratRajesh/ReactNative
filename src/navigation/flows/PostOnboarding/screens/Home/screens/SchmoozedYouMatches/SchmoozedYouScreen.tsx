import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, SectionList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Show, StyledText } from '@components';
import { dimensions } from '@foundation';
import {
  useReactedMatchesCache,
  useSchmoozedYouMatches,
  useUserDetailsQuery,
  useFetchInitData,
  useInitDataMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import type { Props } from './types';

import {
  CountBadge,
  FirstComplimentModal,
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

  const { data, isFetchingNextPage } = useSchmoozedYouMatches();

  const { mutate } = useInitDataMutation();

  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const showComplimentModal = userAppConfig
    ? !userAppConfig.firstTimeComplimentModalShown
    : false;

  const { data: reactedMatchesCache } = useReactedMatchesCache({});

  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const incognitoModalState = useContext(IncognitoModalValueContext);
  const setIncognitoModalState = useContext(IncognitoModalSetterContext);

  const [complimentModalVisible, setComplimentModalVisible] = useState(false);
  const [complimentMatch, setComplimentMatch] = useState<{
    complimentMatch: {
      matchSuggestion: MatchProfile;
      score: number;
    } | null;
    index: number;
  }>();

  const hasMatches = data
    ? data.pages[0].schmoozedYouMatches.length > 0
    : false;

  const matchList = useMemo(() => {
    if (!data) return [];
    const uniqueMatches = new Set();
    const result: { matchSuggestion: MatchProfile; score: number }[] = [];
    data.pages.forEach((page) => {
      page.schmoozedYouMatches.forEach((match) => {
        const identifier = match.matchSuggestion.otherUserProfile.userId;
        if (!uniqueMatches.has(identifier)) {
          const scmSetContainsMatchId = reactedMatchesCache
            ? hasMatchId(reactedMatchesCache?.schmoozedYouMatches, identifier)
            : false;
          const scmU1RecSetContainsMatchId = reactedMatchesCache
            ? hasMatchId(reactedMatchesCache?.pendingMatchScmYouRec, identifier)
            : false;
          if (scmSetContainsMatchId || scmU1RecSetContainsMatchId) return;
          uniqueMatches.add(identifier);
          result.push(match);
        }
      });
    });
    return result;
  }, [data, reactedMatchesCache]);

  const totalCount = useMemo(() => matchList.length, [matchList.length]);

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
    if (matchList.length > MATCHES_PER_PAGE) {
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
            onPress={() => navigateToMatchScreen(index, section.data[i])}
          >
            <MatchItem item={section.data[i]} />
          </Pressable>
        );
      }

      return <View style={styles.sectionContainer}>{items}</View>;
    },
    [navigateToMatchScreen]
  );
  const dataToRender = useMemo(() => {
    const MATCHES_PER_PAGE = 12;

    // Divide the entire matchList into compliments and others
    const compliments: { matchSuggestion: MatchProfile; score: number }[] = [];
    const others: { matchSuggestion: MatchProfile; score: number }[] = [];

    matchList.forEach((item) => {
      if (item.matchSuggestion.matchUserActions.compliments.length > 0) {
        compliments.push(item);
      } else {
        others.push(item);
      }
    });

    // Sort the others based on score in ascending order
    const sortedOthers = others.sort((a, b) => a.score - b.score);

    // Combine compliments (up to COMPLIMENT_SLOTS) with sorted others to form the initial list
    let finalList = [
      ...compliments.slice(0, COMPLIMENT_SLOTS), // Limit compliments to the first COMPLIMENT_SLOTS items
      ...sortedOthers.slice(
        0,
        MATCHES_PER_PAGE - Math.min(compliments.length, COMPLIMENT_SLOTS)
      ), // Fill the rest with sorted others
    ];

    // If the final list is less than 12 items, add more compliments if available
    if (finalList.length < MATCHES_PER_PAGE) {
      const remainingSlots = MATCHES_PER_PAGE - finalList.length;
      finalList = [
        ...finalList,
        ...compliments.slice(
          COMPLIMENT_SLOTS,
          COMPLIMENT_SLOTS + remainingSlots
        ),
      ];
    }

    // Extract matchSuggestion property from each item
    return finalList.map((item) => item.matchSuggestion);
  }, [matchList]);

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

  // useEffect hook to handle side effects related to compliment matches
  useEffect(() => {
    // If showComplimentModal is false or matchList is empty, do nothing and return early
    if (!showComplimentModal || matchList.length === 0) {
      return;
    }

    // Extract the first N matches from matchList
    const firstNMatches = matchList.slice(0, MATCHES_PER_PAGE);

    // Initialize a variable to store the match with a compliment
    let complimentMatch: {
      matchSuggestion: MatchProfile;
      score: number;
    } | null = null;

    // Initialize a variable to store the index of the match with a compliment
    let index = -1;

    // Iterate over the first N matches to find a match with compliments
    for (let i = 0; i < firstNMatches.length; i++) {
      const item = firstNMatches[i];
      // Check if the current match has any compliments
      if (item.matchSuggestion.matchUserActions.compliments.length > 0) {
        // If found, set complimentMatch and index
        complimentMatch = item;
        index = i;
        break; // Exit the loop as soon as a match with a compliment is found
      }
    }

    // If a match with a compliment is found, update the state and show the compliment modal
    if (complimentMatch !== null) {
      // Update the state with the found compliment match and its index
      setComplimentMatch({ complimentMatch, index });
      // Set the compliment modal to visible
      setComplimentModalVisible(true);
    }
    // The effect depends on matchList and showComplimentModal
  }, [matchList, showComplimentModal]);

  const onCloseModal = useCallback(() => {
    setComplimentModalVisible(false);
    setComplimentMatch(undefined);
    mutate({ firstTimeComplimentModalShown: true });
  }, [mutate]);

  const hasCrushMatches = useMemo(() => {
    if (!data) return false;
    const firstMatch = data.pages[0].schmoozedYouMatches[0];
    if (!firstMatch) return false;
    return !!firstMatch.matchSuggestion.inviteYourCrushDetails;
  }, [data]);

  useEffect(() => {
    AnalyticsManager.registerScreen('SchmoozedYou Matches Screen');
  }, []);

  return (
    <>
      <View style={[styles.wrapper, wrapperStyle]}>
        <Header
          goToProfileScreen={goToProfileScreen}
          goToSettingsScreen={goToSettingsScreen}
        />
        <Show when={!!data}>
          <Show
            fallback={<NoSchmoozedYouMatchesLayer />}
            when={hasMatches || isFetchingNextPage}
          >
            <>
              <View style={styles.countWrapper}>
                <CountBadge count={totalCount ?? 0} />
              </View>
              <SectionList
                ListFooterComponent={renderFooter}
                contentContainerStyle={{ paddingHorizontal: 12 }}
                renderItem={renderSection}
                sections={sections}
                showsVerticalScrollIndicator={false}
                stickySectionHeadersEnabled={false}
                ListHeaderComponent={
                  <Show when={!!incognitoStatus}>
                    <IncognitoInfoCard />
                  </Show>
                }
                renderSectionHeader={({ section: { title } }) => (
                  <StyledText style={styles.sectionHeader} variant="h4">
                    {title}
                  </StyledText>
                )}
              />
              <View style={styles.firstMatchTipWrapper}>
                <FirstMatchTip />
              </View>
              <Modal transparent visible={complimentModalVisible}>
                <FirstComplimentModal
                  complimentMatch={
                    complimentMatch?.complimentMatch?.matchSuggestion
                  }
                  navigateToMatchScreen={() => {
                    navigateToMatchScreen(
                      complimentMatch?.index ?? -1,
                      complimentMatch?.complimentMatch?.matchSuggestion
                    );
                    onCloseModal();
                  }}
                  onClose={onCloseModal}
                />
              </Modal>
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
      {/* <AnimatedBox /> */}
      <SchmoozedYouScreen {...props} />
    </IncognitoModalProvider>
  );
};

export default SchmoozedYouScreenWithContext;
