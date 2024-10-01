import type { ReactElement, ReactNode } from 'react';

import type { TextInputProps } from 'react-native';

export interface Props extends TextInputProps {
  children?: ReactNode;
  leftSlot?: ReactElement;
  otherRenderedMessageOptions?: ReactElement;
  onSend: (message: string) => void;
  value?: string;
  hideSendButton?: boolean;
}

export type ChatInputboxRef = {
  focus: () => void;
  setText: (text: string) => void;
};
