import { MatchRaw } from '@api/v3/matches/types';
import { CamelCasedPropertiesDeep } from 'type-fest';

type MatchData = CamelCasedPropertiesDeep<MatchRaw>;
export interface Props {
  list: MatchData[];
  onSwipe?: () => void;
  openUgcSheet: () => void;
  onReportPress?: () => void;
}

export type ScrollToComponent =
  | 'povMemes'
  | 'photoDump'
  | 'prompts'
  | 'watchList'
  | 'artists';

export interface SwipeableCardProps {
  data: MatchData;
  position: number;
  onSwipe?: (status: string) => void;
  openUgcSheet: () => void;
  count?: number;
  onReportPress?: () => void;
}
