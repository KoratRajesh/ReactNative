import { MatchUgcMemes } from '@api/v3/matches/types';

export type Props = {
  memes: MatchUgcMemes[];
  index: number;
  onTapClose: () => void;
  showCompliment: boolean;
  onTapCompliment: (index: number) => void;
};
