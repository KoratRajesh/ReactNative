import type { ColorValue } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  borderColor?: ColorValue;
  color?: ColorValue;
  progress: number;
  variant?: 'sm' | 'md' | 'lg' | 'xs';
  backgroundColor?: ColorValue;
  borderRadius?: number;
}

export interface ProgressBarBaseProps {
  borderColor?: ColorValue;
  color?: ColorValue;
  progress: SharedValue<number>;
  variant: 'sm' | 'md' | 'lg' | 'xs';
  backgroundColor?: ColorValue;
  borderRadius?: number;
}
