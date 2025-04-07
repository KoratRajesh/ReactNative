import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import type { MemeSwipeAction } from '../../types';

export interface Props {
  list: Array<MemeSwipeableItem | PromoSwipeableItem>;
  onSwipe: (args: SwipeHandlerArgs) => void;
  onSharePress: (
    item: MemeSwipeableItem & { screen: string; flow: 'ugc' | 'post' }
  ) => void;
  onPress?: (item: MemeSwipeableItem) => void;
  onLongPress?: (item: MemeSwipeableItem) => void;
  onTapHandleName?: (item: MemeSwipeableItem) => void;
  hideButtons?: boolean;
  openReferralSheet: () => void;
  onPressMemeOfficerCard?: (item: MemeSwipeableItem) => void;
}

interface SwipeHandlerArgs {
  action: MemeSwipeAction;
  data: MemeSwipeableItem | PromoSwipeableItem;
  shownAt: Date;
  videoPlaybackTime?: number;
}

export type CardItemProps = {
  itemData;
  isFirstCard;
  hideButtons;
  globalMutestate;
  onPressHandler;
  onPressMute;
  longPressHandler;
  sharePressHandler;
};
