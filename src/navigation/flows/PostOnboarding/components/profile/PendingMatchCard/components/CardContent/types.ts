import { MatchProfile } from '@api/v3/matches/types';

export interface Props {
  data: MatchProfile;
  variant: 'blue' | 'green';
  schmoozeMatch: () => void;
  snoozeMatch: () => void;
  superVibeMatch: () => void;
  openUgcSheet: () => void;
  openVerifiedSheet: () => void;
  onReportPress?: () => void;
}
export type ViewOffsets = {
  height: number;
  y: number;
};
