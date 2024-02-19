import { InviteYourCrushDetails } from '@api/v3/matches/types';
import { Compliment } from '@types';
import type { ReactNode } from 'react';

export interface Props {
  children?: ReactNode;
  mediaDetails: {
    url: string;
    blurHash: string;
  };
  openUgcSheet?: () => void;
  showUGCBadge: boolean;
  compliment: Compliment | null;
  isSuperLiked: boolean;
  name: string;
  viewProfile?: boolean;
  variant: 'blue' | 'green';
  onPressPhoto?: () => void;
  crushFlow?: boolean;
  crushDetails?: InviteYourCrushDetails | null;
}
