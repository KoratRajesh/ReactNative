import { Key, ReactNode } from 'react';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  children?: ReactNode;
  gap?: number;
  keyExtractor?: (index: number) => Key;
  scrollOffset?: SharedValue<number>;
  width: number;
}
