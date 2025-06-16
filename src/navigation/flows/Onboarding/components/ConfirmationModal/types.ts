import { ReactElement } from 'react';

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
};
