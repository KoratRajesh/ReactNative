import type { ReactElement, ReactNode } from 'react';
import type { TextInputProps } from 'react-native';

export interface Props extends TextInputProps {
  children?: ReactNode;
  leftSlot?: ReactElement;
  otherRenderedMessageOptions?: ReactElement;
  onSend: (message: string) => void;
}

export type ChatInputboxRef = {
  focus: () => void;
};
