import { NewUgcMeme } from '@types';

export type Props = {
  onClose: () => void;
  item: NewUgcMeme;
  onDeletePress: (textKey: string) => void;
  onPressPrivacySettings: () => void;
  navigateToPreviousScreen: () => void;
};
