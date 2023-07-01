import { MatchRaw } from '@api/v3/matches/typess';
import { CamelCasedPropertiesDeep } from 'type-fest';

type MatchData = CamelCasedPropertiesDeep<MatchRaw>;
export interface Props {
  list: MatchData[];
  onSwipe?: () => void;
}

export interface SwipeableCardProps {
  data: MatchData;
  position: number;
  onSwipe?: () => void;
}
