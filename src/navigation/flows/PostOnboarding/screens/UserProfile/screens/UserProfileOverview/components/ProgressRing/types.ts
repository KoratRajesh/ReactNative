import type { ViewStyle } from 'react-native';

export interface Props {
  color?: string;
  backgroundColor?: string;
  completePercent: number;
  ringWidth?: number;
  style?: ViewStyle;
}
