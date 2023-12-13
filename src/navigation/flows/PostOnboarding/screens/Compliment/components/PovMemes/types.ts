import { IPov } from '@api/v3/matches/types';
import { Compliment } from '@types';

export type Props = {
  povMemes: IPov[];
  reactToMatch: (compliment: Compliment) => void;
  index: number;
};
