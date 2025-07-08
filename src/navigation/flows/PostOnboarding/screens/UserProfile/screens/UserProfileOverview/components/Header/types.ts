import { Animated } from 'react-native';
export interface Props {
  opacity: Animated.AnimatedInterpolation<string | number>;
  introShown: boolean;
}
