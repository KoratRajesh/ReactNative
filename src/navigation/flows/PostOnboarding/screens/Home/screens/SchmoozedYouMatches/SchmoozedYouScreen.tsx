import { useCallback, useContext, useMemo } from 'react';
import { Modal, Pressable, SectionList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FlashIcon, HeartIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  SchmoozedYouCacheData,
  useSchmoozedYouCache,
  useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
  useFetchInitData,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import type { Props } from './types';

import {
  Header,
  IncognitoInfoCard,
  MatchItem,
  MatchLoadingFallback,
  MoreMatchesCard,
  NoSchmoozedYouMatchesLayer,
  PauseModeContent,
  RefreshNudge,
  VerificationFilter,
  FirstMatchTip,
} from './components';

import { MatchProfile } from '@api/v3/matches/types';
import { IncognitoOffModal } from '@navigation/flows/PostOnboarding/components';
import {
  IncognitoModalProvider,
  IncognitoModalSetterContext,
  IncognitoModalValueContext,
} from './providers';
import styles from './sstyles';

import { useCalculateSyGrid, useSchmoozedYouTabVisit } from './hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { PreferenceTypes } from '../../../Preferences/types';

const NUM_COLS = 2;
const SchmoozedYouScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const { data: schmoozedYouConfig } = useFetchInitData({
    select: (data) => data.schmoozedYouConfig,
  });

  const queryClient = useQueryClient();

  const { isRefetching } = useSchmoozedYouMatchesV2();
  const { data: syCacheData } = useSchmoozedYouCache({
    select: (data) => ({
      recentMatches: data.recentMatches,
      profileVisitSet: data.profileVisitSet,
      hasUserDismissedReactionNudge: data.hasUserDismissedReactionNudge,
    }),
  });

  const {
    sections: syGrid,
    totalMatchesCount,
    showVerificationFilter,
    calculateNextNMatches,
  } = useCalculateSyGrid();

  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const incognitoModalState = useContext(IncognitoModalValueContext);
  const setIncognitoModalState = useContext(IncognitoModalSetterContext);

  const hasMatches = useMemo(() => {
    if (!syGrid) return false;
    return syGrid.some((section) => section.data.length > 0);
  }, [syGrid]);

  const recentMatches = useMemo(() => {
    if (!syCacheData?.recentMatches) return [];
    return syCacheData.recentMatches;
  }, [syCacheData?.recentMatches]);

  const showRefreshNudge = useMemo(() => {
    const profileVisitSet = syCacheData?.profileVisitSet;
    return Boolean(
      profileVisitSet &&
        totalMatchesCount >= 12 &&
        profileVisitSet.size >= 3 &&
        !syCacheData?.hasUserDismissedReactionNudge
    );
  }, [
    syCacheData?.hasUserDismissedReactionNudge,
    syCacheData?.profileVisitSet,
    totalMatchesCount,
  ]);

  const dismissRefreshNudge = useCallback(() => {
    queryClient.setQueryData<SchmoozedYouCacheData>(
      QueryKeyGenerator.SchmoozedYouCache(),
      (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          hasUserDismissedReactionNudge: true,
        };
      }
    );
  }, [queryClient]);

  const goToProfileScreen = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Opened',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  }, [navigation]);

  const goToSettingsScreen = useCallback(() => {
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MATCH_PREFERENCE,
      scrollToPauseAccount: false,
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Preferences screen',
    });
  }, [navigation]);

  const checkIfIsRecentMatch = useCallback(
    (match: MatchProfile) => {
      const isRecentMatch = recentMatches.some(
        (item) => item.otherUserProfile.userId === match.otherUserProfile.userId
      );
      return isRecentMatch;
    },
    [recentMatches]
  );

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
          : 'Liked';
      const isRecentMatch = checkIfIsRecentMatch(item);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Match card',
        properties: {
          index_of_match: index,
          screen: 'SchmoozedYou',
          other_user_id: item.otherUserProfile.userId,
          action,
          tag_name: isRecentMatch
            ? 'new_match'
            : item.otherUserProfile.activityStatus
            ? 'active_match'
            : undefined,
          profile_verified: item.otherUserProfile.isProfileVerified,
          premium_interaction: item.matchUserActions.isSuperliked
            ? 'superliked'
            : item.matchUserActions.compliments.length > 0
            ? 'complimented'
            : undefined,
          prompt_count: item.otherUserProfile.bioPromptResponses.length,
          photo_count: item.otherUserProfile.userMedia.length,
          profile_completition:
            item.otherUserProfile.profileCompletionPercentage,
        },
      });
      navigation.navigate('ReactToMatch', {
        item,
        indexOfMatch: index,
      });
    },
    [calculateNextNMatches, checkIfIsRecentMatch, navigation, queryClient]
  );

  const hasCrushMatches = useMemo(() => {
    if (!syGrid) return false;
    return syGrid.some((section) =>
      section.data.some((match) => !!match.inviteYourCrushDetails)
    );
  }, [syGrid]);

  const renderFooter = () => {
    if (totalMatchesCount > (schmoozedYouConfig?.totalSyMatchesPerPage ?? 0)) {
      return <MoreMatchesCard />;
    } else return null;
  };

  const renderSection = useCallback(
    ({ section, index }) => {
      if (index % NUM_COLS !== 0) return null;

      const items: JSX.Element[] = [];
      const sectionStartIndex = section.startIndex || 0; // Precomputed start index of the section

      for (let i = index; i < NUM_COLS + index; i++) {
        if (i >= section.data.length) break;
        const flattenedIndex = sectionStartIndex + i;

        items.push(
          <Pressable
            onPress={() =>
              navigateToMatchScreen(flattenedIndex, section.data[i])
            }
          >
            <MatchItem
              flattenedIndex={flattenedIndex}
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

  const renderSectionHeader = useCallback(
    ({ section: { title } }) => (
      <View style={styles.sectionHeader}>
        <Show
          when={title === 'Complimented you'}
          fallback={
            <HeartIcon
              isFilled
              color={colors.primary.blueShadesBlue_4}
              gradientColors={['#BEECFE', '#F5FDFF']}
              size={16}
              strokeWidth={1.6}
            />
          }
        >
          <FlashIcon />
        </Show>

        <StyledText variant="h4">{title}</StyledText>
      </View>
    ),
    []
  );
  useSchmoozedYouTabVisit({
    fetchNewMatches: () => {
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
        exact: true,
      });
    },
  });
  return (
    <>
      <View style={[styles.wrapper, wrapperStyle]}>
        <Header
          goToProfileScreen={goToProfileScreen}
          goToSettingsScreen={goToSettingsScreen}
        />
        <Show fallback={<NoSchmoozedYouMatchesLayer />} when={hasMatches}>
          <Show fallback={<MatchLoadingFallback />} when={!isRefetching}>
            <>
              <Show when={showRefreshNudge}>
                <RefreshNudge onClose={dismissRefreshNudge} />
              </Show>
              <SectionList
                ListFooterComponent={renderFooter}
                keyExtractor={(item) => item.otherUserProfile.userId.toString()}
                renderItem={renderSection}
                renderSectionHeader={renderSectionHeader}
                sections={syGrid}
                showsVerticalScrollIndicator={false}
                stickySectionHeadersEnabled={false}
                ListHeaderComponent={
                  <Show
                    when={!!incognitoStatus}
                    fallback={
                      <Show when={showVerificationFilter}>
                        <View
                          style={[
                            styles.filterWrapper,
                            {
                              marginTop: showRefreshNudge ? 12 : 8,
                            },
                          ]}
                        >
                          <VerificationFilter />
                        </View>
                      </Show>
                    }
                  >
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
