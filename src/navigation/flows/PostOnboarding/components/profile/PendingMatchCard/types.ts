import type { MatchProfile, MatchReaction } from '@types';

export interface Props {
  isOnTop?: boolean;
  data: MatchProfile;
  onAction: (type: MatchReaction) => void;
}
