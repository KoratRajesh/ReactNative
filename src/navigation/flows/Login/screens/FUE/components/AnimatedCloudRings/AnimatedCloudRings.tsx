import { View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import Rings from '../Rings';

import styles from './styles';

import type { Props } from './types';

const AnimatedCloudRings = ({ progress }: Props) => {
  const bottomLeftCloudStyles = useAnimatedStyle(() => {
    return {
      opacity: interpolate(progress.value, [30, 100], [0, 1]),
      left: `${interpolate(progress.value, [30, 100], [2, 12])}%`,
    };
  });

  const topRightCloudStyles = useAnimatedStyle(() => {
    return {
      opacity: interpolate(progress.value, [30, 100], [0, 1]),
      right: `${interpolate(progress.value, [30, 100], [2, 12])}%`,
    };
  });

  return (
    <View style={styles.wrapper}>
      <Rings progress={progress} />
      <Animated.Image
        resizeMode="contain"
        source={require('@images/fue-screen/cloud.webp')}
        style={[styles.cloud, styles.topRightCloud, topRightCloudStyles]}
      />
      <Animated.Image
        resizeMode="contain"
        source={require('@images/fue-screen/cloud.webp')}
        style={[styles.cloud, styles.bottomLeftCloud, bottomLeftCloudStyles]}
      />
    </View>
  );
};

export default AnimatedCloudRings;
