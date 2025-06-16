import { ModalProperties } from '../../types';

export type Props = {
  modalProperties: ModalProperties;
  onClose: () => void;
  onPressPrivacySettings: () => void;
};
