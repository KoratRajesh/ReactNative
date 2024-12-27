import { useEffect } from 'react';
import { useSharedValue, withSpring } from 'react-native-reanimated';

import ProgressBarBase from './ProgressBarBase';

import { colors } from '@foundation';

import type { Props } from './types';

const ProgressBar = ({
  progress,
  borderColor = colors.common.black,
  color = colors.primary.yaleBlue,
  variant = 'md',
  backgroundColor,
}: Props) => {
  const progressAnimation = useSharedValue(0);
  useEffect(() => {
    if (typeof progress === 'number') {
      progressAnimation.value = withSpring(Math.min(progress, 100), {
        damping: 15,
      });
    }
  }, [progress, progressAnimation]);

  const progressValue =
    typeof progress === 'number' ? progressAnimation : progress;

  return (
    <ProgressBarBase
      backgroundColor={backgroundColor}
      borderColor={borderColor}
      color={color}
      progress={progressValue}
      variant={variant}
    />
  );
};

export default ProgressBar;
