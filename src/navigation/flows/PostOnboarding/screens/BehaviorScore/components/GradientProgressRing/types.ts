import type { ViewStyle } from 'react-native';

export interface Props {
  color?: string;
  completePercent: number;
  style?: ViewStyle;
  gradientColors?: string[];
}
