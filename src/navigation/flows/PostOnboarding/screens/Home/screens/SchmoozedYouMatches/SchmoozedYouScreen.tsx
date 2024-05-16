import { FlashList } from '@shopify/flash-list';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  useFetchInitData,
  useInitDataMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import type { Props } from './types';

import { HeaderProfileButton } from '../../components';
import {
  CountBadge,
  FirstComplimentModal,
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
    if (!showComplimentModal || matchList.length === 0) {
      return;
    }

    const firstNMatches = matchList.slice(0, MATCHES_PER_PAGE);

    let complimentMatch: {
      matchSuggestion: MatchProfile;
      score: number;
    } | null = null;
    let index = -1;

    for (let i = 0; i < firstNMatches.length; i++) {
      const item = firstNMatches[i];
      if (item.matchSuggestion.matchUserActions.compliments.length > 0) {
        complimentMatch = item;
        index = i;
        break;
      }
    }

    if (complimentMatch !== null) {
      setComplimentMatch({ complimentMatch, index });
      setComplimentModalVisible(true);
    }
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
        <View style={styles.header}>
          <HeaderProfileButton onPress={goToProfileScreen} />
          <View style={styles.headingWrapper}>
            <OutlinedText variant="h2-pro">Schmoozed you</OutlinedText>
          </View>
          <TopNavIconButton
            size="md"
            icon={
              <PreferenceIcon
                color={colors._newColors.primary.yaleBlue}
                size={dimensions[4]}
              />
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
