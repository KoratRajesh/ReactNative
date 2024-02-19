import { MatchUgcMemes } from '@api/v3/matches/types';
import { NewUgcMeme } from '@types';
export type Props = {
  ugcMemes: NewUgcMeme[] | MatchUgcMemes[];
  currentIndex: number;
  setCurrentIndex: (index: number) => void;

  handleLoadMore?: () => void;
  initialIndex: number;
};
