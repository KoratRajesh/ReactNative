import { View } from 'react-native';
import Animated, {
  useAnimatedRef,
  useScrollViewOffset,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenFrame } from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import { Header } from './components';

import styles from './styles';

// Duration of each frame if the app is run in 60 FPS.
const SINGLE_FRAME_DURATION_IN_MS = 16;

const UserProfileOverviewScreen = () => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(dimensions[10], bottom) };

  const scrollViewRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollViewOffset(scrollViewRef);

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
        />
      </View>
    </ScreenFrame>
  );
};

export default UserProfileOverviewScreen;
