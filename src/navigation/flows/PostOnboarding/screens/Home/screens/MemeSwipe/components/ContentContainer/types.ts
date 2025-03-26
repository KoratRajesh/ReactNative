import { MemeSwipeableItem } from '@types';

export type Props = {
  onLongPress: (item: MemeSwipeableItem) => void;
  onTapHandleName: (item: MemeSwipeableItem) => void;
  residualTime: React.MutableRefObject<number>;
  trackingTime: React.MutableRefObject<Date>;
  closeOptionsBottomSheet: () => void;
};
