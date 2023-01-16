import { Key, ReactNode } from 'react';
import { AccessibilityProps } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

export interface Props extends AccessibilityProps {
  children?: ReactNode;
  gap?: number;
  keyExtractor?: (index: number) => Key;
  scrollOffset?: SharedValue<number>;
  testID?: string;
  width: number;
}
