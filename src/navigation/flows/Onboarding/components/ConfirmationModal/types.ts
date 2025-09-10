import { ReactElement } from 'react';
import { StyleProp, ViewStyle } from 'react-native';

export type Props = {
  icon?: ReactElement;
  title: string;
  highlightWords: string[];
  subtitle: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  showPrimaryButton?: boolean;
  exactMatch?: boolean;
  iconWrapperStyle?: StyleProp<ViewStyle>;
};
