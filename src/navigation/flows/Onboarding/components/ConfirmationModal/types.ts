import { ReactElement } from 'react';

export type Props = {
  icon: ReactElement;
  title: string;
  highlightWord: string;
  subtitle: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
};
