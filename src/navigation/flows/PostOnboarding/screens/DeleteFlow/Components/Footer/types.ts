import { ReactNode } from 'react';

export type Props = {
  showTextButton: boolean;
  onPressMainCTA: () => void;
  onPressTextCTA?: () => void;
  mainCTA: string;
  textCTA?: string;
  icon?: ReactNode;
  isDisabled?: boolean;
};
