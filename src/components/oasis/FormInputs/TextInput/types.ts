import type { ReactNode } from 'react';
import type { TextInputProps, ViewStyle } from 'react-native';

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
  onIconPress?: () => void;
}
