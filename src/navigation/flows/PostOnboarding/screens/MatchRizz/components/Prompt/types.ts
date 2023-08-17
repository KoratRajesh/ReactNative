import { Compliment } from '@types';

export type Props = {
  answer: string;
  name: string;
  prompt: string;
  onFocused: (name: unknown, component: string) => void;
  reactToMatch: (compliment: Compliment) => void;
};
