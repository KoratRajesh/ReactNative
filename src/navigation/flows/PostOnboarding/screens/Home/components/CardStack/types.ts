import { ReactNode } from 'react';

import { MemeSwipeableItem, PromoSwipeableItem } from '@types';

export interface Props {
  itemsData: Map<number, MemeSwipeableItem | PromoSwipeableItem>;
  onSwipe: (action: 'SCHMOOZE' | 'SNOOZE' | 'SUPERLIKE') => void;
}

export interface AnimatedSwipeableCardProps {
  children: ReactNode;
  position: number;
  totalCards: number;
  onSwipe: (action: 'SCHMOOZE' | 'SNOOZE' | 'SUPERLIKE') => void;
}
