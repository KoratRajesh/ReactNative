import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const ProgressBarWidget = ({ progress, color = colors.lilacPurple }: Props) => {
  const progressAnimation = useSharedValue(0);

  const progressBarStyle = useAnimatedStyle(() => {
    const percentWidth = interpolate(
      progressAnimation.value,
      [0, 50],
      [0, 100],
      Extrapolation.CLAMP
    );

    return {
      backgroundColor: color,
      opacity: progressAnimation.value === 0 ? 0 : 1,
      width: `${percentWidth}%`,
    };
  });

  useEffect(() => {
    progressAnimation.value = withSpring(Math.min(progress, 100), {
      damping: 15,
    });
  }, [progress, progressAnimation]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.emptyBar} />
      <Animated.View style={[styles.bar, progressBarStyle]} />
    </View>
  );
};

export default ProgressBarWidget;
