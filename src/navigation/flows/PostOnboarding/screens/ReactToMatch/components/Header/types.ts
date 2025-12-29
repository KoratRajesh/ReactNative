import { JSX } from 'react';

export interface Props {
  onBackPress: () => void;
  onPressUndoSnooze: () => void;
  isUndoAvailable: boolean;
  customTitle?: JSX.Element;
  tipsShown: boolean;
  showUndo: boolean;
}
