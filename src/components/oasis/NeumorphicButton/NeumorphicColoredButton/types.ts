import type { ReactNode } from 'react';
import type { AccessibilityProps } from 'react-native';

export interface Props extends AccessibilityProps {
  children: ReactNode;
  color: string;
  testID?: string;
  onPress?: () => void;
}
