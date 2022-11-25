import { Key, ReactNode } from 'react';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  alignment?: 'center' | 'start' | 'end';
  aspectRatio?: number;
  children: ReactNode;
  columnsPerTile?: number;
  isNested?: boolean;
  hasBullets?: boolean;
  keyExtractor?: (index: number) => Key;
  scrollOffset?: SharedValue<number>;
  widthDeviation?: number;
}
