import type { MatchReaction } from '@types';

import { MatchRaw } from '@api/v3/matches/types';
import { CamelCasedPropertiesDeep } from 'type-fest';

export type ScrollToComponent =
  | 'povMemes'
  | 'photoDump'
  | 'prompts'
  | 'watchList'
  | 'artists';

type MatchData = CamelCasedPropertiesDeep<MatchRaw>;
export interface Props {
  isOnTop?: boolean;
  data: MatchData;
  onAction: (type: MatchReaction) => Promise<void>;
  count?: number;
  openUgcSheet: () => void;
  variant: 'green' | 'blue';
  navigateToRizz: (component: ScrollToComponent, index?: number) => void;
  openVerifiedSheet: () => void;
  onReportPress?: () => void;
}
