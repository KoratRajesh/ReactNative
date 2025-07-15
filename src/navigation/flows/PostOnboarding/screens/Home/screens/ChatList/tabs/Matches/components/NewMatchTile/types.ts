import { MatchActionType } from '@types';

export interface Props {
  createdAt: number;
  profilePicUrl: string;
  onPress?: () => void;
  matchtype?: MatchActionType;
}

export interface RingProps {
  percent: number;
}
