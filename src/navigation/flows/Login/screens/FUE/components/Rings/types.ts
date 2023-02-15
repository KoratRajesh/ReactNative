import type { ColorValue, ViewStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  innerRingColor?: ColorValue;
  middleRingColor?: ColorValue;
  outerRingColor?: ColorValue;
  progress: SharedValue<number>;
  width?: ViewStyle['width'];
}
