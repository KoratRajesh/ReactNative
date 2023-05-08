import type { ColorValue } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  color?: ColorValue;
  progress: number;
}

export interface ProgressBarBaseProps {
  color?: ColorValue;
  progress: SharedValue<number>;
}
