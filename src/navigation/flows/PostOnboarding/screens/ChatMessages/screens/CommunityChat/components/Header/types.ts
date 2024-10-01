import { Animated } from 'react-native';
export type Props = {
  navigateToPrevScreen: () => void;
  onPressMoreOptions: () => void;
  smallHeaderOpacity: number;
  height: Animated.Value;
};
