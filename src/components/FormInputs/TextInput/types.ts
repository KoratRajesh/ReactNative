import { ReactNode } from 'react';
import { TextInputProps, ViewStyle } from 'react-native';

export interface Props extends TextInputProps {
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  isDisabled?: boolean;
  isInvalid?: boolean;
  style?: ViewStyle;
}
