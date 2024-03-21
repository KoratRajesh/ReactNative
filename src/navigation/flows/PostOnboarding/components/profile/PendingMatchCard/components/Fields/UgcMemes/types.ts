import { MatchUgcMemes } from '@api/v3/matches/types';

export interface Props {
  data: MatchUgcMemes[];
  ownerName: string;
  variant: 'blue' | 'green';
  flow: 'match' | 'profile' | 'self-profile';
  totalCount: number;
  onSnapToIndex?: (index: number) => void;
  otherUserId: number;
}
