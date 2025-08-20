import { ModalProps } from 'react-native';

export type Props = ModalProps & {
  children: React.ReactNode;
  disableOverlayPress?:boolean;
};
export type BottomModalRef = {
  present: () => void;
  dismiss: () => void;
};
