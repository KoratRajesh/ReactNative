import { ModalProps } from 'react-native';

export type Props = ModalProps & {
  children: React.ReactNode;
};
export type CenterModalRef = {
  present: () => void;
  dismiss: () => void;
};
