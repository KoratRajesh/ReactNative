import { TextInputProps } from 'react-native';

export type Props = Omit<
  TextInputProps,
  'blurOnSubmit' | 'placeholderColor' | 'style'
>;

export interface TextInputWithCrossProps extends Props {
  onCrossPress: () => void;
}
