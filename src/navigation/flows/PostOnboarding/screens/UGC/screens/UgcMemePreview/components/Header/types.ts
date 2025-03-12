import { NewUgcMeme } from '@types';

export type Props = {
  text: string;
  navigateToPreviousScreen: () => void;
  showMenu: boolean;
  meme: NewUgcMeme;
  onDeletePress: (textKey: string) => void;
  navigateToTagingScreen: () => void;
};
