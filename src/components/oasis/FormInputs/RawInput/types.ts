import { ReactElement } from 'react';
import { AccessibilityProps, ViewStyle } from 'react-native';

export interface Props extends AccessibilityProps {
  children?: ReactElement;
  isDisabled?: boolean;
  isFocused?: boolean;
  isInvalid?: boolean;
  placeholder?: string;
  style?: ViewStyle;
}
