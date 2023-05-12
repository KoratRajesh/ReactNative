import type { MatchProfile } from '@types';

export interface Props {
  list: MatchProfile[];
  onSwipe?: () => void;
}

export interface SwipeableCardProps {
  data: MatchProfile;
  position: number;
  onSwipe?: () => void;
}
