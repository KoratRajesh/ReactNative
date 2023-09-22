import type { ReactNode } from 'react';

export interface Props {
  children?: ReactNode;
  colors?: string[];
  shouldCloseKeyboard?: boolean;
  screenName?: string;
}
