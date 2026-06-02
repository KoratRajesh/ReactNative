import type { ColorValue } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  borderColor?: ColorValue;
  color?: ColorValue;
  progress: number | SharedValue<number>;
  variant?: 'sm' | 'md' | 'xs';
  backgroundColor?: ColorValue;
  borderRadius?: number;
  isDamped?: boolean;
  rememberProgress?: boolean;
}

export interface ProgressBarBaseProps {
  borderColor?: ColorValue;
  color?: ColorValue;
  progress: SharedValue<number>;
  variant: 'sm' | 'md' | 'xs';
  backgroundColor?: ColorValue;
  borderRadius?: number;
}
