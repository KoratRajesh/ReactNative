import { useEffect } from 'react';
import { useSharedValue, withSpring } from 'react-native-reanimated';

import ProgressBarBase from './ProgressBarBase';

import { borderRadii, colors } from '@foundation';

import type { Props } from './types';
let lastKnownProgress = 0;

const ProgressBar = ({
  progress,
  borderColor = colors.common.black,
  color = colors.primary.yaleBlue,
  variant = 'md',
  backgroundColor,
  borderRadius = borderRadii.lg,
  isDamped = true,
  rememberProgress = true,
}: Props) => {
  const progressAnimation = useSharedValue(
    typeof progress === 'number'
      ? rememberProgress
        ? lastKnownProgress || progress
        : progress
      : 0
  );
  useEffect(() => {
    if (typeof progress === 'number') {
      const target = Math.min(progress, 100);
      progressAnimation.value = withSpring(target, {
        damping: isDamped ? 20 : 15, // Increased damping to prevent overshoot
        stiffness: 90,
      });
      if (rememberProgress) {
        lastKnownProgress = target;
      }
    }
  }, [isDamped, progress, progressAnimation, rememberProgress]);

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
