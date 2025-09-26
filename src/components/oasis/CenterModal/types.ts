import { ModalProps } from 'react-native';
export type Props = ModalProps & {
  children: React.ReactNode;
  dismissible?: boolean;
  wrapperStyle?: Record<string, unknown>;
};
export type CenterModalRef = {
  present: () => void;
  dismiss: () => void;
};
