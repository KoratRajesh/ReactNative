import { View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import styles from './styles';
import { borderWidths, colors, dimensions } from '@foundation';

import type { ProgressBarBaseProps } from './types';

const ProgressBarBase = ({
  progress,
  borderColor = colors._newColors.common.black,
  color = colors._newColors.primary.yaleBlue,
  backgroundColor = colors._newColors.common.white,
  variant = 'sm',
}: ProgressBarBaseProps) => {
  const emptyBarStyle = { borderColor, backgroundColor };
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
      ? 6
      : variant == 'sm'
      ? dimensions[2] + 2 * borderWidths.zero
      : dimensions[2] + 2 * borderWidths.normal;

  return (
    <View style={[styles.wrapper, { height }]}>
      <View style={[styles.emptyBar, emptyBarStyle]} />
      <Animated.View style={[styles.bar, progressBarStyle]} />
    </View>
  );
};

export default ProgressBarBase;
