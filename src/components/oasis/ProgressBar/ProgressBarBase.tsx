import { View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import styles from './styles';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import type { ProgressBarBaseProps } from './types';

const ProgressBarBase = ({
  progress,
  borderColor = colors.black,
  color = colors.lilacPurple,
  backgroundColor = colors.white,
  variant = 'sm',
  borderRadius = borderRadii.lg,
}: ProgressBarBaseProps) => {
  const emptyBarStyle = { borderColor, backgroundColor, borderRadius };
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
      borderRadius,
    };
  });

  const height =
    variant == 'xs'
      ? 6
      : variant == 'sm'
      ? dimensions[2] + 2 * borderWidths.zero
      : dimensions[2] + 2 * borderWidths.normal;

  return (
    <View style={[styles.wrapper, { height, borderRadius }]}>
      <View style={[styles.emptyBar, emptyBarStyle]} />
      <Animated.View style={[styles.bar, progressBarStyle]} />
    </View>
  );
};

export default ProgressBarBase;
