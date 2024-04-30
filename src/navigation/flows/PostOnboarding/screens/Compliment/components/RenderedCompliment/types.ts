import { Compliment } from '@types';
import { SectionType } from '../../types';
import { MatchUgcMemes } from '@api/v3/matches/types';

export type Props = {
  initialParams: {
    section: SectionType;
    index: number;
    meta?: { meme?: MatchUgcMemes };
  };
  reactToMatch: (compliment: Compliment) => void;
};
