import { Compliment } from '@types';
import type { ReactNode } from 'react';

export interface Props {
  children?: ReactNode;
  url: string;
  openUgcSheet?: () => void;
  showUGCBadge: boolean;
  compliment: Compliment | null;
  isSuperLiked: boolean;
  viewProfile?: boolean;
  variant: 'blue' | 'green';
}
