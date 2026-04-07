import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

export interface Props {
  children: ReactNode;
  style?: ViewStyle;
  extraPadding?: number;
  keyboardGap?: number;
  disabled?: boolean;
}
