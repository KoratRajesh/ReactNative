import type { ReactNode } from 'react';
import type { AccessibilityProps } from 'react-native';

export interface Props extends AccessibilityProps {
  children: ReactNode;
  testID?: string;
  onPress?: () => void;
}
