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
  borderColor = colors.black,
  color = colors.lilacPurple,
}: ProgressBarBaseProps) => {
  const emptyBarStyle = { borderColor };
  const progressBarStyle = useAnimatedStyle(() => {
    const percentWidth = interpolate(
      progress.value,
      [0, 100],
      [0, 100],
      Extrapolation.CLAMP
    );

    return {
      borderColor,
      backgroundColor: color,
      opacity: progress.value === 0 ? 0 : 1,
      width: `${percentWidth}%`,
    };
  });

  return (
    <View style={styles.wrapper}>
      <View style={[styles.emptyBar, emptyBarStyle]} />
      <Animated.View style={[styles.bar, progressBarStyle]} />
    </View>
  );
};

export default ProgressBarBase;
