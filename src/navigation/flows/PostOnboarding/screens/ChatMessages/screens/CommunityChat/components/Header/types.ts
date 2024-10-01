import { Animated } from 'react-native';
export type Props = {
  navigateToPrevScreen: () => void;
  onPressMoreOptions: () => void;
  height: Animated.Value;
};
