import type { Key, ReactNode } from 'react';
import type { AccessibilityProps, ViewStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface Props extends AccessibilityProps {
  alignment?: 'center' | 'start' | 'end';
  aspectRatio?: number;
  bulletColor?: string;
  children: ReactNode;
  columnsPerTile?: number;
  isNested?: boolean;
  hasBullets?: boolean;
  keyExtractor?: (index: number) => Key;
  scrollOffset?: SharedValue<number>;
  testID?: string;
  totalColumns?: 6 | 8;
  widthDeviation?: number;
  wrapperStyle?: ViewStyle;
}
