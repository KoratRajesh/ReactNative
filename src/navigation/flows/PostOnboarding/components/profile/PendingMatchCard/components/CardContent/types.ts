import { MatchRaw } from '@api/v3/matches/types';
import { Dispatch, SetStateAction } from 'react';
import { CamelCasedPropertiesDeep } from 'type-fest';

type MatchData = CamelCasedPropertiesDeep<MatchRaw>;
export interface Props {
  data: MatchData;
  variant: 'blue' | 'green';
  schmoozeMatch: () => void;
  snoozeMatch: () => void;
  showRive: boolean;
  setShowRive: Dispatch<SetStateAction<boolean>>;
  povAnimationComplete: () => void;
  openUgcSheet: () => void;
}
