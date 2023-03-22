import type { MatchProfile } from '@types';

export interface Props {
  map: Map<MatchProfile['userId'], MatchProfile>;
}

export interface SwipeableCardProps {
  data: MatchProfile;
  position: number;
}
