import { UgcMeme } from '@types';
// import { assetsMapping } from './MemeOptions';
export type Props = {
  index: number;
  item: UgcMeme;
  onClose: () => void;
  onPressPrivacySettings: () => void;
  // keys: (keyof typeof assetsMapping)[];
  keys: string[];
};
