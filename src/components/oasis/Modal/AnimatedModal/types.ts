import { Modal, ModalProps } from 'react-native';

export type Props = ModalProps & {
  isAnimated?: boolean;
  uri: string;
  onClose?: () => void;
};
export type AnimatedModalRef = Modal;
