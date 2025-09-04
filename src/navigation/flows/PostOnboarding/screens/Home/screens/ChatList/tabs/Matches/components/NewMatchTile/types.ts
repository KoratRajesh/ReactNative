import { MatchActionType } from '@types';

export interface Props {
  createdAt: number;
  profilePicUrl: string;
  onPress?: () => void;
  matchtype?: MatchActionType;
  expireAfter?: number;
}

export interface RingProps {
  percent: number;
}
