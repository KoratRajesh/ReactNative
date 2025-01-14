import { FastImageProps } from 'react-native-fast-image';

export interface Props {
  title: string;
  imageSource: FastImageProps['source'];
  onPress: () => void;
}
