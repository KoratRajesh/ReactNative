import type { MatchReaction } from '@types';

import { MatchProfile } from '@api/v3/matches/types';

export type ScrollToComponent =
  | 'povMemes'
  | 'photoDump'
  | 'prompts'
  | 'watchList'
  | 'artists';

export interface Props {
  isOnTop?: boolean;
  data: MatchProfile;
  onAction: (type: MatchReaction) => Promise<void>;
  count?: number;
  openUgcSheet: () => void;
  variant: 'green' | 'blue';
  navigateToRizz: (component: ScrollToComponent, index?: number) => void;
  openVerifiedSheet: () => void;
  onReportPress?: () => void;
}
