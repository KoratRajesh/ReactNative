import { ModalProps, StyleProp, ViewStyle } from 'react-native';
export type Props = ModalProps & {
  children: React.ReactNode;
  dismissible?: boolean;
  wrapperStyle?: StyleProp<ViewStyle>;
  mainContainerStyle?: StyleProp<ViewStyle>;
};
export type CenterModalRef = {
  present: () => void;
  dismiss: () => void;
};
