import { Queue } from '@utils';

import { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import { MemeSwipeAction } from '../../types';

export interface Props {
  itemsData: Queue<MemeSwipeableItem | PromoSwipeableItem>;
  onSwipe: (args: SwipeHandlerArgs) => void;
}

interface SwipeHandlerArgs {
  action: MemeSwipeAction;
  memeId: number;
  shownAt: Date;
}
