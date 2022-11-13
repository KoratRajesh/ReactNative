import { ImageProps } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  imageSource: ImageProps['source'];
  positionIndex: number;
  scrollOffset: SharedValue<number>;
  title: string;
  width: number;
}
