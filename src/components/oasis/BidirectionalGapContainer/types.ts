import { ReactNode } from 'react';
import { ViewStyle } from 'react-native';

export interface Props {
  children: ReactNode;
  gap?: number;
  style?: Omit<ViewStyle, 'alignItems' | 'flex' | 'justifyContent'>;
}
