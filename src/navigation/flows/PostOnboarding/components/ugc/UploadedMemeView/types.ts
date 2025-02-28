import { MatchUgcMemes } from '@api/v3/matches/types';

export interface Props {
  data: MatchUgcMemes[];
  // ownerName: string;
  // totalCount: number;
  // onSnapToIndex?: (index: number) => void;
  // otherUserId: number;
  // profileNudgePrompted?: boolean; // not related to ugc
  // matchType?: 'pending' | 'schmooze';
}

export type CrossButtonProps = {
  onPress: () => void;
};
