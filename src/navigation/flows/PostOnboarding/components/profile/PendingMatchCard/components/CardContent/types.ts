import { MatchProfile } from '@api/v3/matches/types';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  data: MatchProfile;
  variant: 'blue' | 'green';
  matchType: 'pending' | 'schmooze';
  schmoozeMatch: () => void;
  snoozeMatch: () => void;
  superVibeMatch: () => void;
  openUgcSheet: () => void;
  scrollPercent?: SharedValue<number>;
  openVerifiedSheet: () => void;
  profileNudgePrompted?: boolean;
  onReportPress?: () => void;
  onPressMatchRec?: () => void;
}
export type ViewOffsets = {
  height: number;
  y: number;
};
