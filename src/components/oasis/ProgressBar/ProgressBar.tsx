import { useEffect } from 'react';
import {
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import ProgressBarBase from './ProgressBarBase';

import { borderRadii, colors } from '@foundation';

import type { Props } from './types';

const ProgressBar = ({
  progress,
  borderColor = colors.common.black,
  color = colors.primary.yaleBlue,
  variant = 'md',
  backgroundColor,
  borderRadius = borderRadii.lg,
  isDamped = true,
}: Props) => {
  const progressAnimation = useSharedValue(0);
  useEffect(() => {
    if (typeof progress === 'number') {
      const targetProgress = Math.min(progress, 100);
      progressAnimation.value = isDamped
        ? withSpring(targetProgress, { damping: 15 })
        : withTiming(targetProgress, { duration: 100 });
    }
  }, [isDamped, progress, progressAnimation]);

  const progressValue =
    typeof progress === 'number' ? progressAnimation : progress;

  return (
    <ProgressBarBase
      backgroundColor={backgroundColor}
      borderColor={borderColor}
      borderRadius={borderRadius}
      color={color}
      progress={progressValue}
      variant={variant}
    />
  );
};

export default ProgressBar;
