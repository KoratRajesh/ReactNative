import { ReactNode } from 'react';
import { AccessibilityProps, ViewStyle } from 'react-native';

export interface Props extends AccessibilityProps {
  children?: ReactNode | ReactNode[] | null;
  isDisabled?: boolean;
  isFocused?: boolean;
  isInvalid?: boolean;
  placeholder?: string;
  style?: ViewStyle;
}
