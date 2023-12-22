import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

export interface Props {
  children: ReactNode;
  isSentBySelf: boolean;
  style?: ViewStyle;
  maxWidth?: any;
}
