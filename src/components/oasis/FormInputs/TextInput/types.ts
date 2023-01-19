import { ReactNode } from 'react';
import { TextInputProps, ViewStyle } from 'react-native';

type ModifiedTextInputProps = Omit<
  TextInputProps,
  'editable' | 'placeholderTextColor'
>;

export interface Props extends ModifiedTextInputProps {
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  isDisabled?: boolean;
  isInvalid?: boolean;
  style?: ViewStyle;
}
