import { NewUgcMeme } from '@types';

export type Props = {
  meme: NewUgcMeme | undefined;
  onClose: () => void;
  onPressPrivacySettings: () => void;
};
