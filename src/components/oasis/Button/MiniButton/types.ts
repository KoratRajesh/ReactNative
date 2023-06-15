import type { AccessibilityProps } from 'react-native';

export interface Props extends AccessibilityProps {
  label: string;
  testID?: string;
  onPress?: () => void;
}
