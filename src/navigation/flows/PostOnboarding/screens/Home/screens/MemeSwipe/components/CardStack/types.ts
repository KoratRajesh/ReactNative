import { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import { MemeSwipeAction } from '../../types';

export interface Props {
  itemsData: Array<MemeSwipeableItem | PromoSwipeableItem>;
  onSwipe: (args: SwipeHandlerArgs) => void;
}

interface SwipeHandlerArgs {
  action: MemeSwipeAction;
  memeId: number;
  shownAt: Date;
}
