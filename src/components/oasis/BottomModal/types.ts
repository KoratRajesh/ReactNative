import { ModalProps } from 'react-native';

export type Props = ModalProps & {
  children: React.ReactNode;
};
export type BottomModalRef = {
  present: () => void;
  dismiss: () => void;
};
