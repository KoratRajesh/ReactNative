import { Pressable, View, ViewToken } from 'react-native';
import Animated, { withTiming } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowDivider,
  MicOnIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledGradientText,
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
import { OracleCuratedForYouCategorie, Profile } from '@api/v3/matches/types';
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
  const { data: curatedForYou, isLoading } = useOracleCuratedForYouQuery({});

  const { mutateAsync: revealMatchMutation, isLoading: revealMatchLoading } =
    useOracleRevealPendingMatchMutation({});
  const { data: revealPendingMatches } = useOracleRevealPendingMatchesPaginated(
    {}
  );
  console.log('===>>>', revealPendingMatches);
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
      console.log(profile);
      console.log(revealMatchLoading);
      const data = await revealMatchMutation({
        userId: profile.userId,
      });
      console.log(data);
      navigation.navigate('MatchSuggestion', {
        type: 'pending',
        parent: 'meme-swipe',
        animation: 'slide_from_bottom',
        globalSearchSelectedProfile: data.pendingMatch,
        screenType: 'U1_ORACLE_CURATED_REVEAL',
        // undoFrom: '',
      });
    },
    [navigation, revealMatchLoading, revealMatchMutation]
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

  const headerComponent = useMemo(
    () => (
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
    ),
    []
  );

  const onPressFooter = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      navigation.navigate('VoiceInput', { type });
    },
    [navigation]
  );

  const onPresHeader = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      navigation.navigate('VoiceInput', { type });
    },
    [navigation]
  );

  const footerComponent = useMemo(
    () => (
      <View style={styles.footerWrapper}>
        <MeetFooterVoiceCard onPressFooter={onPressFooter} />
      </View>
    ),
    [onPressFooter]
  );

  const keyExtractor = useCallback(
    (item: OracleCuratedForYouCategorie) => item.category.toString(),
    []
  );
  const listData = useMemo(() => {
    return curatedForYou?.categories ?? [];
  }, [curatedForYou]);

  const onPressMicIcon = useCallback(() => {
    navigation.navigate('VoiceInput', { type: 'ideal_match' });
  }, [navigation]);

  const hasCuratedProfiles = useMemo(() => {
    return (curatedForYou?.categories ?? []).length > 0;
  }, [curatedForYou?.categories]);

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
            <Show fallback={null} when={hasCuratedProfiles}>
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
              fallback={<MeetEmptyState onPresHeader={onPresHeader} />}
              when={hasCuratedProfiles}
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
