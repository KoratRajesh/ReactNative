import type {
  ImageProps,
  ImageSourcePropType,
  ImageStyle,
  ViewStyle,
} from 'react-native';

export interface Props extends Omit<ImageProps, 'source'> {
  containerStyle?: ViewStyle;
  localFallbackSource?: ImageSourcePropType;
  source?: ImageSourcePropType;
  style?: ImageStyle;
}
