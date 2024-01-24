import { UgcMeme } from '@types';

export type Props = {
  index: number;
  item: UgcMeme;
  onClose: () => void;
  onPressPrivacySettings: () => void;
};
