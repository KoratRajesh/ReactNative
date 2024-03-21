import { NewUgcMeme } from '@types';

export type Props = {
  meme: NewUgcMeme | undefined;
  onPress: () => void;
  navigateToMemePreview: () => void;
  onPressPrivacySettings: () => void;
  fireAutomaticToggleMutation: (sections: number[]) => void;
};
