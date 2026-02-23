import { Pressable, View, ViewToken } from 'react-native';
import Animated, { withTiming } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowDivider,
  ArrowIcon,
  MicOnIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledGradientText,
  StyledText,
} from '@components';
import { memo, useCallback, useMemo, useRef, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import {
  MeetShimmerList,
  ProfileSection,
  MeetFooterVoiceCard,
  MeetEmptyState,
} from './components';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { primitiveStorage } from '@storage';
import { MetaInfoStorageKeys } from '@storage/keys';
import styles from './styles';
import {
  useOracleCuratedForYouQuery,
  useOracleRevealPendingMatchesPaginated,
  useOracleRevealPendingMatchMutation,
  useViewProfileMutation,
} from '@hooks';
import {
  useTabBarScrollHandler,
  useTabBarVisibility,
} from '../../providers/TabBarVisibilityProvider';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  MatchProfile,
  OracleCuratedForYouCategorie,
  Profile,
} from '@api/v3/matches/types';
import FastImage from '@d11/react-native-fast-image';

const MeetScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const scrollHandler = useTabBarScrollHandler();

  const { translateY } = useTabBarVisibility();
  useFocusEffect(
    useCallback(() => {
      return () => {
        translateY.value = withTiming(0, { duration: 300 });
      };
    }, [translateY])
  );

  const wrapperStyle = useMemo(
    () => ({ paddingTop: Math.max(top, dimensions[12]) }),
    [top]
  );
  const {
    data: curatedForYou,
    isLoading,
    refetch,
  } = useOracleCuratedForYouQuery({});

  // TODO: Verify capture logic. Currently:
  // false (or missing) -> Show capture option ??
  // true -> Hide capture option ??
  const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
  const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;

  //TODO: set condition for set true
  const showReactedtoallprofiles = false;

  const { mutateAsync: revealMatchMutation } =
    useOracleRevealPendingMatchMutation({});
  const { data: revealPendingMatches } = useOracleRevealPendingMatchesPaginated(
    {}
  );
  const revealedProfilesCount = useMemo(
    () => revealPendingMatches?.pages?.[0]?.pendingMatchesCountTotal ?? 0,
    [revealPendingMatches?.pages]
  );

  const { mutate: viewProfile } = useViewProfileMutation({});
  const visibleProfilesRef = useRef<Set<number>>(new Set());
  const trackingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const flushTracking = useCallback(() => {
    if (visibleProfilesRef.current.size === 0) return;

    const idsString =
      primitiveStorage.getString(MetaInfoStorageKeys.OracleCuratedViewIds) ??
      '[]';
    const idsArray = JSON.parse(idsString) as number[];
    const newIdsToTrack: number[] = [];

    visibleProfilesRef.current.forEach((id) => {
      if (!idsArray.includes(id)) {
        idsArray.push(id);
        newIdsToTrack.push(id);
      }
    });

    if (newIdsToTrack.length > 0) {
      viewProfile({
        payload: {
          other_user_ids: newIdsToTrack,
          flow_name: 'U1_ORACLE_CURATED_MINI_VIEW',
        },
      });
      primitiveStorage.set(
        MetaInfoStorageKeys.OracleCuratedViewIds,
        JSON.stringify(idsArray)
      );
    }
    visibleProfilesRef.current.clear();
  }, [viewProfile]);

  const trackProfile = useCallback(
    (profileId: number) => {
      visibleProfilesRef.current.add(profileId);
      if (trackingTimeoutRef.current) {
        clearTimeout(trackingTimeoutRef.current);
      }
      trackingTimeoutRef.current = setTimeout(flushTracking, 150);
    },
    [flushTracking]
  );

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 1,
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      viewableItems.forEach(
        ({ item }: { item: OracleCuratedForYouCategorie }) => {
          if (item && item.profiles) {
            item.profiles.slice(0, 3).forEach((p) => trackProfile(p.userId));
          }
        }
      );
    },
    [trackProfile]
  );

  useEffect(() => {
    if (curatedForYou?.categories?.length) {
      const timer = setTimeout(() => {
        curatedForYou.categories.slice(0, 3).forEach((cat) => {
          cat.profiles.slice(0, 3).forEach((p) => trackProfile(p.userId));
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [curatedForYou, trackProfile]);

  useEffect(() => {
    return () => {
      if (trackingTimeoutRef.current) clearTimeout(trackingTimeoutRef.current);
    };
  }, []);

  const onPressProfile = useCallback(
    async (profile: Profile) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchResult,
        eventName: 'Profile Clicked',
        properties: {
          other_user_id: profile.userId,
          screen: 'Meet Screen',
        },
      });
      if (profile.revealed) {
        navigation.navigate('MatchSuggestion', {
          type: 'pending',
          parent: 'meme-swipe',
          animation: 'slide_from_bottom',
          globalSearchSelectedProfile: {
            otherUserProfile: profile,
          } as unknown as MatchProfile,
          screenType: 'U1_ORACLE_CURATED_PENDING',
        });
        return;
      }
      const data = await revealMatchMutation({
        userId: profile.userId,
      });
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.AISearchResult,
      //   eventName: 'Profile Mini-Reveal - Clicked',
      //   properties: {
      //     other_user_id: profile.userId,
      //     screen: 'Meet Screen',
      //   },
      // });
      navigation.navigate('MatchSuggestion', {
        type: 'pending',
        parent: 'meme-swipe',
        animation: 'slide_from_bottom',
        globalSearchSelectedProfile: data.pendingMatch,
        screenType: 'U1_ORACLE_CURATED_REVEAL',
      });
    },
    [navigation, revealMatchMutation]
  );

  const renderSection = useCallback(
    ({ item }: { item: OracleCuratedForYouCategorie }) => (
      <ProfileSection
        profiles={item.profiles}
        title={item.category}
        totalCount={item.count}
        onPressProfile={onPressProfile}
        onProfileVisible={trackProfile}
      />
    ),
    [onPressProfile, trackProfile]
  );

  const onPressRevealedProfiles = useCallback(() => {
    navigation.navigate('RevealOraclePendingMatches');
    // logEvent(EventEnum.AISearchScreen, 'Unreacted Revealed Profiles CTA');
  }, [navigation]);

  const headerComponent = useMemo(
    () => (
      <View style={styles.headerContainer}>
        <Show when={revealedProfilesCount > 0}>
          <Pressable
            style={styles.revealedProfilesButton}
            onPress={onPressRevealedProfiles}
          >
            <View style={styles.revealedProfilesLeftContent}>
              {revealPendingMatches?.pages?.[0]?.pendingMatches
                ?.slice(0, 2)
                .map((match, index) => (
                  <FastImage
                    key={match.otherUserProfile.userId}
                    source={{
                      uri: match.otherUserProfile.userMedia[0]?.photoUrl,
                    }}
                    style={[
                      styles.revealedProfileAvatar,
                      index === 1 && styles.revealedProfileAvatarOverlap,
                    ]}
                  />
                ))}
              <StyledText style={styles.revealedProfilesText} variant="b-ultra">
                {`Revealed profiles (${revealedProfilesCount})`}
              </StyledText>
            </View>
            <ArrowIcon color={colors.primary.yaleBlue} />
          </Pressable>
        </Show>
        <Show when={!showReactedtoallprofiles}>
          <View style={styles.curatedTitleWrapper}>
            <ArrowDivider width={60} />
            <FastImage
              resizeMode="contain"
              source={require('@images/common/green-leaf.webp')}
              style={styles.leftLeaf}
            />
            <StyledGradientText
              colors={['#E1F5A2', '#8DCFA3']}
              style={styles.curatedTitleText}
              variant="h2"
            >
              Curated profiles
            </StyledGradientText>
            <FastImage
              resizeMode="contain"
              source={require('@images/common/green-leaf.webp')}
              style={styles.rightLeaf}
            />
            <ArrowDivider width={60} />
          </View>
        </Show>
      </View>
    ),
    [
      showReactedtoallprofiles,
      onPressRevealedProfiles,
      revealPendingMatches?.pages,
      revealedProfilesCount,
    ]
  );

  const onPressFooter = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      navigation.navigate('VoiceInput', { type, onSuccess: refetch });
    },
    [navigation, refetch]
  );

  const onPresHeader = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      navigation.navigate('VoiceInput', { type, onSuccess: refetch });
    },
    [navigation, refetch]
  );

  const footerComponent = useMemo(
    () => (
      <View style={styles.footerWrapper}>
        <Show
          when={showReactedtoallprofiles}
          fallback={
            <StyledText style={styles.footerText} variant="b2">
              ⌛ Curated profiles will be refreshed everyday
            </StyledText>
          }
        >
          <StyledText style={styles.reactedtoallprofiles} variant="b-ultra">
            You reacted to all profiles for today, new profiles will be
            refreshed everyday
          </StyledText>
        </Show>
        <MeetFooterVoiceCard
          hasCaptureAboutMe={!captureAboutMe}
          hasCaptureIdealMatch={!captureIdealMatch}
          onPressFooter={onPressFooter}
        />
      </View>
    ),
    [captureAboutMe, captureIdealMatch, onPressFooter, showReactedtoallprofiles]
  );

  const keyExtractor = useCallback(
    (item: OracleCuratedForYouCategorie) => item.category.toString(),
    []
  );
  const listData = useMemo(() => {
    return curatedForYou?.categories ?? [];
  }, [curatedForYou]);

  const onPressMicIcon = useCallback(() => {
    const type = !captureIdealMatch ? 'ideal_match' : 'about_me';
    navigation.navigate('VoiceInput', {
      type,
      onSuccess: refetch,
    });
  }, [captureIdealMatch, navigation, refetch]);

  const hasCuratedProfiles = useMemo(() => {
    return (curatedForYou?.categories ?? []).length > 0;
  }, [curatedForYou?.categories]);

  const showTopRightVoiceIcon = useMemo(() => {
    return hasCuratedProfiles && (!captureAboutMe || !captureIdealMatch);
  }, [captureAboutMe, captureIdealMatch, hasCuratedProfiles]);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#050505', '#04111B', '#06292D']}
          end={{ x: 0, y: 0 }}
          start={{ x: 0, y: 1 }}
          style={styles.bgOverlay}
        />
        <View style={[styles.header, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <View style={styles.headingWrapper}>
              <OutlinedText variant="h2-pro">Match maker</OutlinedText>
            </View>
            <Show when={showTopRightVoiceIcon}>
              <Pressable
                style={styles.microIconWrapper}
                onPress={onPressMicIcon}
              >
                <MicOnIcon color={colors.background.tidalGreen} size={16} />
              </Pressable>
            </Show>
          </View>
        </View>
        <View style={styles.listWrapper}>
          {isLoading ? (
            <MeetShimmerList />
          ) : (
            <Show
              when={hasCuratedProfiles}
              fallback={
                <MeetEmptyState
                  hasCaptureAboutMe={!captureAboutMe}
                  hasCaptureIdealMatch={!captureIdealMatch}
                  onPresHeader={onPresHeader}
                />
              }
            >
              <Animated.FlatList
                ListFooterComponent={footerComponent}
                ListHeaderComponent={headerComponent}
                contentContainerStyle={styles.listContent}
                data={listData}
                keyExtractor={keyExtractor}
                renderItem={renderSection}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                viewabilityConfig={viewabilityConfig}
                onScroll={scrollHandler}
                onViewableItemsChanged={onViewableItemsChanged}
              />
            </Show>
          )}
        </View>
      </View>
    </ScreenFrame>
  );
};

export default memo(MeetScreen);
