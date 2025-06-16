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
  borderColor = colors.common.black,
  color = colors.primary.yaleBlue,
  backgroundColor = colors.common.white,
  variant = 'sm',
  borderRadius = borderRadii.lg,
}: ProgressBarBaseProps) => {
  const emptyBarStyle = { borderColor, backgroundColor };
  const borderStyles = { borderRadius };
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

  const height =
    variant == 'xs'
      ? 4
      : variant == 'sm'
      ? dimensions[2] + 2 * borderWidths.zero
      : dimensions[2] + 2 * borderWidths.normal;

  return (
    <View style={[styles.wrapper, { height }, borderStyles]}>
      <View style={[styles.emptyBar, emptyBarStyle, borderStyles]} />
      <Animated.View style={[styles.bar, progressBarStyle, borderStyles]} />
    </View>
  );
};

export default ProgressBarBase;
