import { Compliment, RegisteredWatchlistItem } from '@types';

export type Props = {
  bingeList: RegisteredWatchlistItem[];
  reactToMatch: (compliment: Compliment) => void;
  index: number;
};
