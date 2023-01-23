import { View } from 'react-native';
import Animated, {
  useAnimatedRef,
  useScrollViewOffset,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from './components';
import { ScreenFrame } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

// Duration of each frame if the app is run in 60 FPS.
const SINGLE_FRAME_DURATION_IN_MS = 16;

const UserProfileOverviewScreen = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(dimensions[10], bottom) };

  const scrollViewRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollViewOffset(scrollViewRef);

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <Header
            scrollOffset={scrollOffset}
            onBackButtonPress={navigateToPreviousScreen}
          />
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
