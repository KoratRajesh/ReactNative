import type { TextInputProps } from 'react-native';

export interface Props extends Omit<TextInputProps, 'style'> {
  label?: string;
  isSingleLine?: boolean;
  isTextEmpty?: boolean;
  onPress: () => void;
  showButton: boolean;
}
