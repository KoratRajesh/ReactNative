import { MatchProfile } from '@api/v3/matches/types';
export interface Props {
  list: MatchProfile[];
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
  data: MatchProfile;
  position: number;
  onSwipe?: (status: string) => void;
  openUgcSheet: () => void;
  count?: number;
  onReportPress?: () => void;
}
