import type { TextInputProps } from 'react-native';

type ModifiedTextInput = Omit<
  TextInputProps,
  | 'caretHidden'
  | 'disableFullscreenUI'
  | 'autoCapitalize'
  | 'autoCorrect'
  | 'blurOnSubmit'
  | 'clearButtonMode'
  | 'keyboardType'
  | 'maxLength'
  | 'placeholder'
  | 'spellCheck'
  | 'style'
  | 'underlineColorAndroid'
>;

export interface Props extends ModifiedTextInput {
  isInvalid?: boolean;
  length?: number;
  value: string;
  onChangeText: (value: string) => void;
  invalidFeedbackText: string;
}

export interface DigitBoxProps {
  isFocused: boolean;
  isInvalid: boolean;
  placeholder?: string;
  value?: string | null;
}
