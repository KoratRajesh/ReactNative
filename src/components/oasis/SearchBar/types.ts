import type { TextInputProps } from 'react-native';

export type Props = Omit<
  TextInputProps,
  'blurOnSubmit' | 'placeholderColor' | 'style'
> & {
  disabled?: boolean;
};

export interface TextInputWithCrossProps extends Props {
  onCrossPress: () => void;
}

export interface TextInputRef {
  blur: () => void;
  clear: () => void;
  focus: () => void;
}

export type SearchBarRef = TextInputRef;
