import type { ImageProps } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  imageSource: ImageProps['source'];
  positionIndex: number;
  scrollOffset: SharedValue<number>;
  title: string;
  width: number;
}
