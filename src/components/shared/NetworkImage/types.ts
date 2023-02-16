import type {
  ImageProps,
  ImageSourcePropType,
  ImageStyle,
  ViewStyle,
} from 'react-native';

export interface Props extends ImageProps {
  containerStyle?: ViewStyle;
  localFallbackSource?: ImageSourcePropType;
  style?: ImageStyle;
}
