import { Modal, ModalProps } from 'react-native';

export type Props = ModalProps & {
  isAnimated?: boolean;
  uri: string;
  onClose?: () => void;
  showBlur?: boolean;
  imageRatio?: number;
};
export type AnimatedModalRef = Modal;
