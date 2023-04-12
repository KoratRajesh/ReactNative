import type { Key, ReactNode } from 'react';
import type { AccessibilityProps } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface Props extends AccessibilityProps {
  bulletColor?: string;
  children?: ReactNode;
  gap?: number;
  keyExtractor?: (index: number) => Key;
  scrollOffset?: SharedValue<number>;
  testID?: string;
  width: number;
}
