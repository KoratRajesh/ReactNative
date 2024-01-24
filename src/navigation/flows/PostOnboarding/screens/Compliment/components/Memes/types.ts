import { Compliment, UgcMeme } from '@types';

export type Props = {
  meme?: UgcMeme;
  reactToMatch: (compliment: Compliment) => void;
};
