import type { MemeSwipeableItem } from '@types';

export interface Props {
  data: MemeSwipeableItem;
  onContactsOpen: () => void;
  onSubmit: () => void;
}
