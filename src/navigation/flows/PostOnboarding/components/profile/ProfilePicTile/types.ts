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
  hasCrush?: boolean;
  isYourCrush?: boolean;
  crushDetails?: {
    description: string;
    invitedDateMsg: string;
    name: string;
    providerMeta: string;
  };
}
