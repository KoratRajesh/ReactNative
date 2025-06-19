import { ResizeMode, ImageStyle } from '@d11/react-native-fast-image';
import { StyleProp } from 'react-native';

export interface Props {
  imagelUrl: string;
  fallbackImage?: number;
  resizeMode?: ResizeMode;
  cache?: 'immutable' | 'web' | 'cacheOnly';
  style?: StyleProp<ImageStyle>;
}
