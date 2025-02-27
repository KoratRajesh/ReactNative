import { InviteYourCrushDetails } from '@api/v3/matches/types';
import { Compliment } from '@types';
import type { ReactNode } from 'react';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  children?: ReactNode;
  mediaDetails: {
    url: string;
    blurHash: string;
  };
  openUgcSheet?: () => void;
  scrollPercent?: SharedValue<number>;
  showUGCBadge: boolean;
  compliment: Compliment | null;
  onPressMatchRec?: () => void;
  isSuperLiked: boolean;
  name: string;
  viewProfile?: boolean;
  variant: 'blue' | 'green';
  matchType?: 'pending' | 'schmooze';
  onPressPhoto?: () => void;
  crushFlow?: boolean;
  crushDetails?: InviteYourCrushDetails | null;
}

export interface MatchRecToolTipProps {
  isSuperLiked: boolean;
  text: string;
}
