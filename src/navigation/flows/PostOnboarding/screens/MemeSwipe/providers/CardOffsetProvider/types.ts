import { ReactNode } from 'react';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  children: ReactNode;
  offsetX: SharedValue<number>;
  offsetY: SharedValue<number>;
}

export interface ContextData {
  offsetX: SharedValue<number>;
  offsetY: SharedValue<number>;
}
