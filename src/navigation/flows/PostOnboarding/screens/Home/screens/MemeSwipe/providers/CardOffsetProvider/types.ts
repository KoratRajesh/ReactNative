import type { ReactNode } from 'react';
import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  children: ReactNode;
  offsetX: SharedValue<number>;
  offsetY: SharedValue<number>;
}

export interface ContextData {
  offsetX: SharedValue<number>;
  offsetY: SharedValue<number>;
}
