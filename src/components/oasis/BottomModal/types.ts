import { ModalProps, StyleProp, ViewStyle } from 'react-native';

export type Props = ModalProps & {
  children: React.ReactNode;
  wrapperStyle?: StyleProp<ViewStyle>;
  innerWrapperStyle?: StyleProp<ViewStyle>;
};
export type BottomModalRef = {
  present: () => void;
  dismiss: () => void;
};
