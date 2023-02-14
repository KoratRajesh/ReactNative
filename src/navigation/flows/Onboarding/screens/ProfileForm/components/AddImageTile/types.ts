import type { Image } from 'react-native-image-crop-picker';

export interface Props {
  onImageSelect?: (image: Image) => void;
}
