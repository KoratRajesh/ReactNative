import { NewUgcMeme } from '@types';
import { ModalProperties } from '../../types';

export type Props = {
  item: NewUgcMeme;
  index: number;
  disablePress?: boolean;
  onPress?: (item: NewUgcMeme, index: number) => void;
  isSelectable?: boolean; // whether to show the checkbox
  isSelected?: boolean; // whether the checkbox is selected
  isFirstUpload?: boolean;
  onLongPress?: (item: NewUgcMeme, index: number) => void;
  setModalProperties: React.Dispatch<React.SetStateAction<ModalProperties>>;
};
