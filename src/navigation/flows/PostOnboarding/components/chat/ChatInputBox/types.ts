import type { ReactElement, ReactNode } from 'react';

import type { StyleProp, TextInputProps, ViewStyle } from 'react-native';

export interface Props extends TextInputProps {
  children?: ReactNode;
  otherRenderedMessageOptions?: ReactElement;
  onSend: (message: string) => void;
  value?: string;
  hideSendButton?: boolean;
  boxContentStyle?: StyleProp<ViewStyle>;
}

export type ChatInputboxRef = {
  focus: () => void;
  setText: (text: string) => void;
};
