import { NewUgcMeme } from '@types';
import { ModalProperties } from '../../types';

export type Props = {
  modalProperties: ModalProperties;
  onClose: () => void;
  openOptionsSheet: (item: NewUgcMeme) => void;
};
