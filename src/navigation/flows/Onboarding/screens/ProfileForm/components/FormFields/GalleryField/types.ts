import { Image } from 'react-native-image-crop-picker';
import { UserDetailsFormFieldType } from '../../../types';

import { Props as FieldProps } from '../types';

export interface Props extends FieldProps<'GALLERY'> {
  maxImagesCount: number;
  onSubmit?: (photos: UserDetailsFormFieldType['GALLERY']) => void;
}

export interface BottomSheetMenuProps {
  hasZeroImages?: boolean;
  onImageSelect?: (image: Image) => void;
  onSubmit?: () => void;
}
