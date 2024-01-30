import { NewUgcMeme } from '@types';

export type Props = {
  meme: NewUgcMeme;
  onDeletePress: (textKey: string) => void;
};
