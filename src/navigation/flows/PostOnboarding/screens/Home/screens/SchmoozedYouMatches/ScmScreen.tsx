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
const hasMatchId = (
  matchSet: Set<{ matchId: number; reaction: MatchReaction }>,
  targetMatchId: number
): boolean => {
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

  const { data: reactedMatchesCache } = useReactedMatchesCache({
    select: (data) => data.schmoozedYouMatches,
  });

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
          const setContainsMatchId = reactedMatchesCache
            ? hasMatchId(reactedMatchesCache, identifier)
            : false;
          if (setContainsMatchId) return;
          uniqueMatches.add(identifier);
          result.push(match);
        }
      });
    });
    return result;
  }, [data, reactedMatchesCache]);

  const totalCount = useMemo(() => matchList.length, [matchList.length]);

  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.FeedScreen,
    //   eventName: 'Profile Button',
    //   properties: {
    //     screen: 'Schmoozed you',
    //   },
    // });
  };

  const goToSettingsScreen = () => {
    navigation.navigate('Settings', { scrollToPauseAccount: false });
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Preferences screen',
    });
  };

  const navigateToMatchScreen = useCallback(
    (item, index) => {
      navigation.navigate('ReactToMatch', {
        item,
        indexOfMatch: index,
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Match card',
        properties: {
          index_of_match: index,
          screen: 'SchmoozedYou',
          other_user_id: item.otherUserProfile.userId,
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
      const numColumns = 2;

      if (index % numColumns !== 0) return null;

      const items: JSX.Element[] = [];

      for (let i = 0; i < numColumns + index; i++) {
        if (i >= section.data.length) break;
        items.push(
          <Pressable
            onPress={() => navigateToMatchScreen(section.data[i], index)}
          >
            <MatchItem item={section.data[i]} />
          </Pressable>
        );
      }

      return <View style={styles.sectionContainer}>{items}</View>;
    },
    [navigateToMatchScreen]
  );

  // Use useMemo to memoize the computed dataToRender value
  const dataToRender = useMemo(() => {
    // If the matchList length is greater than MATCHES_PER_PAGE, process the list
    if (matchList.length > MATCHES_PER_PAGE) {
      // Extract the first N matches from matchList
      const firstNMatches = matchList.slice(0, MATCHES_PER_PAGE);

      // Get the rest of the matches beyond the first N matches
      const restOfMatches = matchList.slice(MATCHES_PER_PAGE);

      // Sort the rest of the matches based on the score in ascending order
      const sortedList = [...restOfMatches].sort((a, b) => a.score - b.score);

      // Combine the first N matches and the sorted rest of the matches,
      // then slice the combined list to keep only the first MATCHES_PER_PAGE items
      // Finally, map the items to extract only the matchSuggestion property
      return [...firstNMatches, ...sortedList]
        .slice(0, MATCHES_PER_PAGE)
        .map((item) => item.matchSuggestion);
    } else {
      // If the matchList length is less than or equal to MATCHES_PER_PAGE,
      // directly map the list to extract only the matchSuggestion property
      return matchList.map((item) => item.matchSuggestion);
    }
    // Recompute dataToRender only when matchList changes
  }, [matchList]);

  const [complimentsToRender, othersToRender] = useMemo(() => {
    const compliments: MatchProfile[] = [];
    const others: MatchProfile[] = [];

    dataToRender.forEach((item) => {
      if (item.matchUserActions.compliments.length > 0) {
        compliments.push(item);
      } else {
        others.push(item);
      }
    });

    return [
      compliments.slice(0, 4), // Limit compliments to the first 4 items
      others,
    ];
  }, [dataToRender]);

  const sections = useMemo(() => {
    return [
      {
        title: 'Compliments',
        data: complimentsToRender,
      },
      {
        title: 'Likes',
        data: othersToRender,
      },
    ];
  }, [complimentsToRender, othersToRender]);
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
              <View style={{ paddingHorizontal: 20 }}>
                <CountBadge count={totalCount ?? 0} />
              </View>
              {/* <View style={{ flex: 1 }}>
                <ScrollView
                  contentContainerStyle={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                  }}
                >
                  {renderedCompliments}
                  {othersToRender.map((item) => (
                    <MatchItem key={item.otherUserProfile.userId} item={item} />
                  ))}
                </ScrollView>
              </View> */}
              <SectionList
                ListFooterComponent={renderFooter}
                contentContainerStyle={{ paddingHorizontal: 12 }}
                renderItem={renderSection}
                sections={sections}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={
                  <Show when={!!incognitoStatus}>
                    <IncognitoInfoCard />
                  </Show>
                }
                renderSectionHeader={({ section: { title } }) => (
                  <StyledText>{title}</StyledText>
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
                      complimentMatch?.complimentMatch?.matchSuggestion,
                      complimentMatch?.index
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
      <SchmoozedYouScreen {...props} />
    </IncognitoModalProvider>
  );
};

export default SchmoozedYouScreenWithContext;
