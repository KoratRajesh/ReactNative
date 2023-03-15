import type { TextInputProps } from 'react-native';

type ModifiedTextInputProps = Omit<
  TextInputProps,
  'blurOnSubmit' | 'editable' | 'placeholderTextColor' | 'onSubmitEditing'
>;

export interface Props extends ModifiedTextInputProps {
  clearTextOnSubmit?: boolean;
  hasIcon?: boolean;
  isDisabled?: boolean;
  onSubmit?: () => void;
}
