import { MatchProfile } from '@api/v3/matches/types';
import { Dispatch, SetStateAction } from 'react';
import { ScrollToComponent } from '../../types';

export interface Props {
  data: MatchProfile;
  variant: 'blue' | 'green';
  schmoozeMatch: () => void;
  snoozeMatch: () => void;
  superVibeMatch: () => void;
  showRive: boolean;
  setShowRive: Dispatch<SetStateAction<boolean>>;
  handleChange: (
    view: ScrollToComponent,
    isVisible: boolean,
    index?: number
  ) => void;
  povAnimationComplete: () => void;
  openUgcSheet: () => void;
  openVerifiedSheet: () => void;
  onReportPress?: () => void;
}
export type ViewOffsets = {
  height: number;
  y: number;
};
