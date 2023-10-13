import { Compliment } from '@types';

export type PovMemes = {
  contentUrl: string;
  postId: number;
  prompt: string;
};
export type Props = {
  povMemes: PovMemes[];
  reactToMatch: (compliment: Compliment) => void;
  index: number;
};
