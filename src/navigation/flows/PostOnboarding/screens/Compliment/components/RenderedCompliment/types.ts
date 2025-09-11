import { SectionType } from '../../types';
import { MatchProfile, MatchUgcMemes } from '@api/v3/matches/types';

export type Props = {
  initialParams: {
    section: SectionType;
    index: number;
    memes?: MatchUgcMemes[];
  };
  profileID?: number;
  userProfile?: MatchProfile;
  onSendAiCompliment: (message: string) => void;
};
