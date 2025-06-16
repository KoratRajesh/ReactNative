import type { ViewProps } from 'react-native';
import { FastImageProps } from '@d11/react-native-fast-image';

export interface Props extends ViewProps {
  resizeMode?: FastImageProps['resizeMode'];
  source: FastImageProps['source'];
  imageStyle?: FastImageProps['style'];
  variant?: 'blue' | 'green';
}
