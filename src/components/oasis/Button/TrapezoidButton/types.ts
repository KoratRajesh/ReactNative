import type { ReactNode } from 'react';
import type { AccessibilityProps, ViewStyle } from 'react-native';

export interface Props extends AccessibilityProps {
  colorScheme?: 'red' | 'green' | 'light-red';
  icon?: ReactNode;
  label: string;
  style?: ViewStyle;
  onPress?: () => void;
}
