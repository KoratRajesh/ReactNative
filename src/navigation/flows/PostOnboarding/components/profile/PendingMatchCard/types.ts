import type { MatchReaction } from '@types';

import { MatchRaw } from '@api/v3/matches/types';
import { CamelCasedPropertiesDeep } from 'type-fest';

type MatchData = CamelCasedPropertiesDeep<MatchRaw>;
export interface Props {
  isOnTop?: boolean;
  data: MatchData;
  onAction: (type: MatchReaction) => Promise<void>;
  openUgcSheet: () => void;
  variant: 'green' | 'blue';
  navigateToRizz: () => void;
}
