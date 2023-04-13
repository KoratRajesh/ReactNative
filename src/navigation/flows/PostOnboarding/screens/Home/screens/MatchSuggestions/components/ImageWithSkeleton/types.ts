import type { ViewProps } from 'react-native';
import type { ImageProps, ImageStyle } from 'expo-image';

export interface Props extends ViewProps {
  contentFit?: ImageProps['contentFit'];
  source: ImageProps['source'];
  imageStyle?: ImageStyle;
}
