import { ReactNode } from 'react';

import { MemeSwipeAction } from '../../types';

export interface Props {
  children: ReactNode;
  position: number;
  totalCards: number;
  xCutoff: number;
  yCutoff: number;
  onSwipe: (action: MemeSwipeAction) => void;
}
