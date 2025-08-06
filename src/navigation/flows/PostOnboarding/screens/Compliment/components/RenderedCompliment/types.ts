import { SectionType } from '../../types';
import { MatchUgcMemes } from '@api/v3/matches/types';

export type Props = {
  initialParams: {
    section: SectionType;
    index: number;
    memes?: MatchUgcMemes[];
  };
  profileID?: number;
};
