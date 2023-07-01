import type { MemeSwipeableItem } from '@types';

export interface Props {
  data?: MemeSwipeableItem | null;
  onDismiss: () => void;
}
