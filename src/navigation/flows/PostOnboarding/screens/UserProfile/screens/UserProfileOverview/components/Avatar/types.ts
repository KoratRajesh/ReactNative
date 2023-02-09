import { MutableRefObject } from 'react';
import { LayoutRectangle } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  collapseProgress: Readonly<SharedValue<number>>;
  selfRectRef: Readonly<MutableRefObject<LayoutRectangle | null>>;
  onPress?: () => void;
}

export interface NameAgeLabelProps {
  additionalCollapsedLeftOffset: number;
  age: number;
  collapseProgress: Readonly<SharedValue<number>>;
  name: string;
  parentFrameRef: Readonly<MutableRefObject<LayoutRectangle | null>>;
}
