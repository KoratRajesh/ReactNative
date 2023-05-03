import type { MatchProfile } from '@types';

export interface Props {
  isOnTop?: boolean;
  data: MatchProfile;
  onAction: (type: 'schmooze' | 'snooze') => void;
}

export interface CardContentProps {
  data: MatchProfile;
}
