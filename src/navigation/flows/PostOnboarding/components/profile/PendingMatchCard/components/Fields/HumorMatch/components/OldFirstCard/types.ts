import { Animated } from 'react-native';

export type Props = {
  variant: 'blue' | 'green';
  showContent: boolean;
  onPressPrev: () => void;
  onPressNext: () => void;
  showRive: boolean;
  showVideo: boolean;
  opacityValue: Animated.Value;
  matchProfilePhoto: string;
  humorScore: string;
  showTapLottie: boolean;
  matchName: string;
};
