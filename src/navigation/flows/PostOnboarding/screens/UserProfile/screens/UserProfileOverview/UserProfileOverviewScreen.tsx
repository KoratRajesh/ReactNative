import { View } from 'react-native';
import Animated, {
  useAnimatedRef,
  useScrollViewOffset,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from './components';
import { ScreenFrame, Show } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';
import { useFetchMemeOfficerData } from '@hooks';
import type { Props } from './types';
// Duration of each frame if the app is run in 60 FPS.
const SINGLE_FRAME_DURATION_IN_MS = 16;

const UserProfileOverviewScreen = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(dimensions[10], bottom) };
  const { data: user } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
    notifyOnChangeProps: ['data'],
  });

  const scrollViewRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollViewOffset(scrollViewRef);

  const navigateToCreateHandle = () => {
    navigation.navigate('CreateHandle');
  };
  const navigateToMemeProfile = () => {
    navigation.navigate('UGC', { screen: 'MemeProfile' });
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <Header scrollOffset={scrollOffset} />
        </View>
        <Animated.ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[wrapperStyle, styles.listWrapper]}
          decelerationRate="fast"
          scrollEventThrottle={SINGLE_FRAME_DURATION_IN_MS}
        >
          <View
            style={{
              paddingHorizontal: dimensions[5],
              paddingTop: dimensions[6],
            }}
          >
            <Show when={!!user}>
              <MemeOfficerCard
                navigateToCreateHandle={navigateToCreateHandle}
                navigateToMemeProfile={navigateToMemeProfile}
                parent="user profile"
                user={user!}
                navigateToAddMemes={(images) => {
                  navigation.navigate('UGC', {
                    screen: 'AddTag',
                    params: { images },
                  });
                }}
              />
            </Show>
          </View>
        </Animated.ScrollView>
      </View>
    </ScreenFrame>
  );
};

export default UserProfileOverviewScreen;
