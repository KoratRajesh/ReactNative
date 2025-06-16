import type { ReactNode } from 'react';
import { ViewStyle } from 'react-native';

export interface Props {
  children: ReactNode;
  extraStyles?: ViewStyle;
}
