import type { Queue } from '@utils';

import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import type { MemeSwipeAction } from '../../types';

export interface Props {
  itemsData: Queue<MemeSwipeableItem | PromoSwipeableItem>;
  onSwipe: (args: SwipeHandlerArgs) => void;
}

interface SwipeHandlerArgs {
  action: MemeSwipeAction;
  memeId: number;
  shownAt: Date;
}
