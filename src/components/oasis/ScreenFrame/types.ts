import type { ReactNode } from 'react';
import type { ColorValue } from 'react-native';

export interface Props {
  children?: ReactNode;
  colors?: readonly [ColorValue, ColorValue];
  shouldCloseKeyboard?: boolean;
  screenName?: string;
}
