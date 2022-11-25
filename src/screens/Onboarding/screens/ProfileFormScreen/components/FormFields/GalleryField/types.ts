import { Image } from 'react-native-image-crop-picker';

import { Props as FieldProps } from '../types';

type InputItem = string;

export type Input = InputItem[];
export interface Props extends FieldProps<Input> {
  maxImagesCount: number;
  onSubmit?: (photos: Input) => void;
}

export interface BottomSheetMenuProps {
  hasZeroImages?: boolean;
  onImageSelect?: (image: Image) => void;
  onSubmit?: () => void;
}
