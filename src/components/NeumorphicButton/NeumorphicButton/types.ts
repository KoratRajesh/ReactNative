import { ReactNode } from 'react';
import { AccessibilityProps } from 'react-native';

export interface Props extends AccessibilityProps {
  children: ReactNode;
  testID?: string;
  onPress?: () => void;
}
