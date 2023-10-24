import { ReactNode } from 'react';
import { Modal, ModalProps } from 'react-native';

export type Props = ModalProps & {
  isAnimated?: boolean;
  children: ReactNode;
};
export type AnimatedModalRef = Modal;
