import { ModalProps } from 'react-native';

export type Props = ModalProps & {
  children: React.ReactNode;
  dismissible?: boolean;
};
export type CenterModalRef = {
  present: () => void;
  dismiss: () => void;
};
