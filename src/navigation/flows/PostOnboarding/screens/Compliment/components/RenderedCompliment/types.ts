import { SectionType } from '@api/v1';
import { MatchProfile, MatchUgcMemes } from '@api/v3/matches/types';

export type Props = {
  initialParams: {
    section: SectionType;
    index: number;
    memes?: MatchUgcMemes[];
  };
  profileID?: number;
  userProfile?: MatchProfile;
  undoProfile?: MatchProfile;
  aiSearchProfile?: MatchProfile;
};
