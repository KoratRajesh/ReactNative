import { FastImageProps } from '@d11/react-native-fast-image';
import { StyleProp, ViewStyle } from 'react-native';

export interface Props {
  title: string;
  imageSource: FastImageProps['source'];
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}
