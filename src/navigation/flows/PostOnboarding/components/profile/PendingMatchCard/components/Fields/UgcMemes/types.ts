import { MatchUgcMemes } from '@api/v3/matches/types';

export interface Props {
  data: MatchUgcMemes[];
  ownerName: string;
  variant: 'blue' | 'green';
  flow: 'match' | 'profile';
  totalCount: number;
  onSnapToIndex?: (index: number) => void;
  otherUserId: number;
  profileNudgePrompted?: boolean; // not related to ugc
}
