import type { ReactNode } from 'react';

import type { MemeSwipeAction } from '../../types';

export interface Props {
  children: ReactNode;
  position: number;
  totalCards: number;
  xCutoff: number;
  yCutoff: number;
  onSwipe: (action: MemeSwipeAction) => void;
  isRelateDisabled?: boolean;
  isEnabled?: boolean;
  enableAfterDelay?: boolean;
  isFirstCard?: boolean;
}
