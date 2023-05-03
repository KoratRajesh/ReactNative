import type { MatchProfile } from '@types';

export interface Props {
  map: Map<MatchProfile['userId'], MatchProfile>;
  onSwipe?: () => void;
}

export interface SwipeableCardProps {
  data: MatchProfile;
  position: number;
  onSwipe?: () => void;
}
