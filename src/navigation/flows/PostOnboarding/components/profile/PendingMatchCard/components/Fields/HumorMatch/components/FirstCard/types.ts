import { IPovMeta } from '@api/v3/matches/types';
import { Animated } from 'react-native';

export type Props = {
  variant: 'blue' | 'green';
  showContent: boolean;
  opacityValue: Animated.Value;
  showVideo: boolean;
  showRive: boolean;
  onPressPrev: () => void;
  onPressNext: () => void;
  meta: IPovMeta;
};
