import { Compliment } from '@types';

export type Props = {
  answer: string;
  prompt: string;
  index: number;
  reactToMatch: (compliment: Compliment) => void;
};
