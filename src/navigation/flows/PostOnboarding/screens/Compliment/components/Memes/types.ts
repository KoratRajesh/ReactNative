import { MatchUgcMemes } from '@api/v3/matches/types';
import { Compliment } from '@types';

export type Props = {
  meme?: MatchUgcMemes;
  reactToMatch: (compliment: Compliment) => void;
};
