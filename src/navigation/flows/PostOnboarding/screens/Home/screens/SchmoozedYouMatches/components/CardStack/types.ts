import { MatchRaw } from '@api/v3/matches/types';
import { CamelCasedPropertiesDeep } from 'type-fest';

type MatchData = CamelCasedPropertiesDeep<MatchRaw>;
export interface Props {
  list: MatchData[];
  onSwipe?: () => void;
  openUgcSheet: () => void;
}

export interface SwipeableCardProps {
  data: MatchData;
  position: number;
  onSwipe?: () => void;
  openUgcSheet: () => void;
}
