import { MatchUgcMemes } from '@api/v3/matches/types';
import { NewUgcMeme } from '@types';

export type Props = {
  item: NewUgcMeme | MatchUgcMemes;
  itemWidth: number;
  itemGap: number;
  shouldPlayVideo: boolean;
};
