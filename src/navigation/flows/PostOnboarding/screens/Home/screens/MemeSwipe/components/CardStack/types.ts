import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import type { MemeSwipeAction } from '../../types';

export interface Props {
  list: Array<MemeSwipeableItem | PromoSwipeableItem>;
  onSwipe: (args: SwipeHandlerArgs) => void;
  onSharePress: (item: MemeSwipeableItem) => void;
  onPress?: (item: MemeSwipeableItem) => void;
  onLongPress?: (item: MemeSwipeableItem) => void;
  hideButtons?: boolean;
}

interface SwipeHandlerArgs {
  action: MemeSwipeAction;
  data: MemeSwipeableItem | PromoSwipeableItem;
  shownAt: Date;
}
