import { useEffect } from 'react';
import { useSharedValue, withSpring } from 'react-native-reanimated';

import ProgressBarBase from './ProgressBarBase';

import { colors } from '@foundation';

import type { Props } from './types';

const ProgressBar = ({ progress, color = colors.lilacPurple }: Props) => {
  const progressAnimation = useSharedValue(0);
  useEffect(() => {
    progressAnimation.value = withSpring(Math.min(progress, 100), {
      damping: 15,
    });
  }, [progress, progressAnimation]);

  return <ProgressBarBase color={color} progress={progressAnimation} />;
};

export default ProgressBar;
