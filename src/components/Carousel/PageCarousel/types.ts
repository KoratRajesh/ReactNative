import { ReactNode } from 'react';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  children?: ReactNode;
  gap?: number;
  scrollOffset: SharedValue<number>;
  width: number;
}
