import type { ReactNode } from 'react';
import type { AccessibilityProps, ViewStyle } from 'react-native';

export interface Props extends AccessibilityProps {
  colorScheme?: 'red' | 'green';
  icon?: ReactNode;
  label: string;
  style?: ViewStyle;
  onPress?: () => void;
}
