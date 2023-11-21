import type { MutableRefObject } from 'react';
import type { LayoutRectangle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  collapseProgress: Readonly<SharedValue<number>>;
  selfRectRef: Readonly<MutableRefObject<LayoutRectangle | null>>;
  onPress?: () => void;
}

export interface NameAgeLabelProps {
  age: number;
  name: string;
  onPress?: () => void;
  isVerified?: boolean;
}
