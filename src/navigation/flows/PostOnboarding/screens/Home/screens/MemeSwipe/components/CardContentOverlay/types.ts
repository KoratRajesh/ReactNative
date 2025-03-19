import type { ReactNode } from 'react';

export interface Props {
  children: ReactNode;
  swipeCutoffX: number;
  swipeCutoffY: number;
  hideRelate?: boolean;
  isVideo?: boolean;
  isFirstCard: boolean;
}
