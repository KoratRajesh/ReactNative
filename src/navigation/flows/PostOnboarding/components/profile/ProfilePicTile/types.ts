import { Compliment } from '@types';
import type { ReactNode } from 'react';
import { SectionType } from '../PendingMatchCard/types';
export interface Props {
  children?: ReactNode;
  url: string;
  openUgcSheet?: () => void;
  showUGCBadge: boolean;
  compliment: Compliment | null;
  isSuperLiked: boolean;
  viewProfile?: boolean;
  variant: 'blue' | 'green';
  handleComplimentPress: (section: SectionType) => void;
}
