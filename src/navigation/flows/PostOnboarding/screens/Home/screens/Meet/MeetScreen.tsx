import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import {
  ArrowDivider,
  OutlinedText,
  ScreenFrame,
  StyledGradientText,
} from '@components';
import { memo, useCallback, useMemo } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { ProfileSection } from './components';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { useOracleCuratedForYouQuery } from '@hooks';
import { useTabBarScrollHandler } from '../../providers/TabBarVisibilityProvider';
import { Profile } from '@api/v3/matches/types';

const MeetScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const scrollHandler = useTabBarScrollHandler();
  // const queryClient = useQueryClient();

  const wrapperStyle = useMemo(
    () => ({ paddingTop: Math.max(top, dimensions[12]) }),
    [top]
  );

  // const { data: appconfig } = useFetchInitData();
  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  // console.log('curatedForYou', curatedForYou);
  // const { data: userProfile } = useUserDetailsQuery();
  // const urls = userProfile?.userMedia?.map((media) => media.photoUrl) ?? [];
  // const sections = [
  //   {
  //     title: '<Category header>1',
  //     list: urls,
  //   },
  //   {
  //     title: '<Category header>2',
  //     list: urls,
  //   },
  //   {
  //     title: '<Category header>3',
  //     list: urls,
  //   },
  //   {
  //     title: '<Category header>4',
  //     list: urls,
  //   },
  // ];

  // const { processNextIntervention, addIntervention } = useInterventionQueue();
  // const isFocused = useIsFocused();
  // const { data: percentComplete = 10 } = useUserDetailsQuery({
  //   select: (data) => data.profileCompletionPercentage,
  // });

  const onPressProfile = useCallback(
    (profile: Profile) => {
      console.log(profile);
      navigation.navigate('VoiceInput', { type: 'ideal_match' });
    },
    [navigation]
  );

  const renderSection = useCallback(
    ({ item }) => (
      <ProfileSection
        profiles={item.profiles}
        title={item.category}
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

  const keyExtractor = useCallback((item) => item.category.toString(), []);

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
          {headerComponent}
          <Animated.FlatList
            // ListHeaderComponent={headerComponent}
            contentContainerStyle={styles.listContent}
            data={curatedForYou}
            keyExtractor={keyExtractor}
            renderItem={renderSection}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            onScroll={scrollHandler}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default memo(MeetScreen);
