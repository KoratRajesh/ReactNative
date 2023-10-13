import { Compliment } from '@types';

export type Props = {
  answer: string;
  prompt: string;
  reactToMatch: (compliment: Compliment) => void;
};
