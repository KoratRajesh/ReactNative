import { AccessibilityProps, ViewStyle } from 'react-native';

export interface Props extends AccessibilityProps {
  children?: JSX.Element | null;
  isDisabled?: boolean;
  isFocused?: boolean;
  isInvalid?: boolean;
  placeholder?: string;
  style?: ViewStyle;
}
