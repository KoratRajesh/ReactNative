import { Image as CropPickerImage } from 'react-native-image-crop-picker';

export interface Props {
  imageAspectRatio?: number;
  onImageSelect: (image: CropPickerImage) => void;
}
