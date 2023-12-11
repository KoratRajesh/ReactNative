import { Animated } from 'react-native';

export type Props = {
  variant: 'blue' | 'green';
  showContent: boolean;
  opacityValue: Animated.Value;
  showVideo: boolean;
  showRive: boolean;
};
