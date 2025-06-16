import { NewUgcMeme } from '@types';
// import { assetsMapping } from './MemeOptions';
export type Props = {
  item: NewUgcMeme;
  onClose: () => void;
  onPressPrivacySettings: () => void;
  // keys: (keyof typeof assetsMapping)[];
};
