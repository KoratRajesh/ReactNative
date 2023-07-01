import type { MatchReaction } from '@types';

import { MatchRaw } from '@api/v3/matches/typess';
import { CamelCasedPropertiesDeep } from 'type-fest';

type MatchData = CamelCasedPropertiesDeep<MatchRaw>;
export interface Props {
  isOnTop?: boolean;
  data: MatchData;
  onAction: (type: MatchReaction) => void;
  variant: 'green' | 'blue';
}
