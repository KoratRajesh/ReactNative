import { Pressable, View } from 'react-native';
import Animated, { withTiming } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowDivider,
  OutlinedText,
  ScreenFrame,
  StyledGradientText,
  StyledText,
} from '@components';
import { memo, useCallback, useMemo } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { MeetShimmerList, ProfileSection } from './components';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import {
  useOracleCuratedForYouQuery,
  useOracleRevealPendingMatchesPaginated,
  useOracleRevealPendingMatchMutation,
} from '@hooks';
import {
  useTabBarScrollHandler,
  useTabBarVisibility,
} from '../../providers/TabBarVisibilityProvider';
import { OracleCuratedForYouCategorie, Profile } from '@api/v3/matches/types';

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
  // const queryClient = useQueryClient();
  // const { processNextIntervention, addIntervention } = useInterventionQueue();
  // const isFocused = useIsFocused();
  // const { data: percentComplete = 10 } = useUserDetailsQuery({
  //   select: (data) => data.profileCompletionPercentage,
  // });

  const { mutateAsync: revealMatchMutation, isLoading: revealMatchLoading } =
    useOracleRevealPendingMatchMutation({});
  const { data: revealPendingMatches } = useOracleRevealPendingMatchesPaginated(
    {}
  );
  console.log('===>>>', revealPendingMatches);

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
        screenType: 'ORACLE_CURATED',
        undoFrom: 'global-ai-search',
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
      />
    ),
    [onPressProfile]
  );

  const headerComponent = useMemo(
    () => (
      <View style={styles.curatedTitleWrapper}>
        <ArrowDivider width={60} />
        <StyledGradientText
          colors={['#E1F5A2', '#8DCFA3']}
          style={styles.curatedTitleText}
          variant="h2"
        >
          Curated profiles
        </StyledGradientText>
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

  const footerComponent = useMemo(
    () => (
      <View style={styles.footerWrapper}>
        <Pressable
          style={styles.footer}
          onPress={() => onPressFooter('ideal_match')}
        >
          <StyledText>{`ideal_match`}</StyledText>
        </Pressable>
        <Pressable
          style={styles.footer}
          onPress={() => onPressFooter('about_me')}
        >
          <StyledText>{`about_me`}</StyledText>
        </Pressable>
      </View>
    ),
    [onPressFooter]
  );

  const keyExtractor = useCallback(
    (item: OracleCuratedForYouCategorie) => item.category.toString(),
    []
  );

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
              <OutlinedText variant="h2-pro">Meet</OutlinedText>
            </View>
          </View>
        </View>
        <View style={styles.listWrapper}>
          {footerComponent}
          {headerComponent}
          {isLoading ? (
            <MeetShimmerList />
          ) : (
            <Animated.FlatList
              contentContainerStyle={styles.listContent}
              data={curatedForYou?.categories ?? []}
              keyExtractor={keyExtractor}
              renderItem={renderSection}
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
              onScroll={scrollHandler}
            />
          )}
        </View>
      </View>
    </ScreenFrame>
  );
};

export default memo(MeetScreen);
