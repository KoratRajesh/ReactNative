import { View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import styles from './styles';
import { colors } from '@foundation';

import type { ProgressBarBaseProps } from './types';

const ProgressBarBase = ({
  progress,
  color = colors.lilacPurple,
}: ProgressBarBaseProps) => {
  const progressBarStyle = useAnimatedStyle(() => {
    const percentWidth = interpolate(
      progress.value,
      [0, 100],
      [0, 100],
      Extrapolation.CLAMP
    );

    return {
      backgroundColor: color,
      opacity: progress.value === 0 ? 0 : 1,
      width: `${percentWidth}%`,
    };
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.emptyBar} />
      <Animated.View style={[styles.bar, progressBarStyle]} />
    </View>
  );
};

export default ProgressBarBase;
