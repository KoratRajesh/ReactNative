import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import type { MemeSwipeAction } from '../../types';

export interface Props {
  list: Array<MemeSwipeableItem | PromoSwipeableItem>;
  onSwipe: (args: SwipeHandlerArgs) => void;
}

interface SwipeHandlerArgs {
  action: MemeSwipeAction;
  memeId: number;
  shownAt: Date;
}
