import type { AccessibilityProps } from 'react-native';

export interface Props extends AccessibilityProps {
  label: string;
  testID?: string;
  isDisabled?: boolean;
  onPress?: () => void;
}
