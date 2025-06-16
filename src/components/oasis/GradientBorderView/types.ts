import type { TextProps, ViewStyle } from 'react-native';

export interface Props extends TextProps {
  children: React.ReactNode;
  borderRadius: number;
  gradientColors: [string, string];
  borderWidth?: number;
  style?: ViewStyle;
}
