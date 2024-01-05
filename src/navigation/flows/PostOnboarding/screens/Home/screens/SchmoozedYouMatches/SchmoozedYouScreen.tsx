import { FlashList } from '@shopify/flash-list';
import { useCallback, useContext, useEffect, useMemo } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  OutlinedText,
  PreferenceIcon,
  Show,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useReactedMatchesCache,
  useSchmoozedYouMatches,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import type { Props } from './types';

import { HeaderProfileButton } from '../../components';
import {
  CountBadge,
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

  const { data: reactedMatchesCache } = useReactedMatchesCache({
    select: (data) => data.schmoozedYouMatches,
  });

  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const incognitoModalState = useContext(IncognitoModalValueContext);
  const setIncognitoModalState = useContext(IncognitoModalSetterContext);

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
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Profile Button',
      properties: {
        screen: 'Schmoozed you',
      },
    });
  };

  const goToSettingsScreen = () => {
    navigation.navigate('Settings');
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

  const renderMatch = useCallback(
    ({ item, index }) => (
      <Pressable onPress={() => navigateToMatchScreen(item, index)}>
        <MatchItem item={item} />
      </Pressable>
    ),
    [navigateToMatchScreen]
  );

  const dataToRender = useMemo(() => {
    if (matchList.length > MATCHES_PER_PAGE) {
      const firstNMatches = matchList.slice(0, MATCHES_PER_PAGE);

      const restOfMatches = matchList.slice(MATCHES_PER_PAGE);

      const sortedList = [...restOfMatches].sort((a, b) => a.score - b.score);

      return [...firstNMatches, ...sortedList]
        .slice(0, MATCHES_PER_PAGE)
        .map((item) => item.matchSuggestion);
    } else {
      return matchList.map((item) => item.matchSuggestion);
    }
  }, [matchList]);

  useEffect(() => {
    AnalyticsManager.registerScreen('SchmoozedYou Matches Screen');
  }, []);

  return (
    <>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <HeaderProfileButton onPress={goToProfileScreen} />
          <View style={styles.headingWrapper}>
            <OutlinedText variant="h2-pro">Schmoozed you</OutlinedText>
          </View>
          <TopNavIconButton
            size="md"
            icon={
              <PreferenceIcon color={colors.steelBlue} size={dimensions[4]} />
            }
            onPress={goToSettingsScreen}
          />
        </View>
        <Show when={!!data}>
          <Show
            fallback={<NoSchmoozedYouMatchesLayer />}
            when={hasMatches || isFetchingNextPage}
          >
            <>
              <View style={{ paddingHorizontal: 20 }}>
                <CountBadge count={totalCount ?? 0} />
              </View>
              <FlashList
                ListFooterComponent={renderFooter}
                contentContainerStyle={{ paddingHorizontal: 12 }}
                data={dataToRender}
                estimatedItemSize={20}
                numColumns={2}
                renderItem={renderMatch}
                showsVerticalScrollIndicator={false}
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
        <PauseModeContent />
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
