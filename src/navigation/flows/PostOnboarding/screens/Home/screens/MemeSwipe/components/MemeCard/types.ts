import type { MemeSwipeableItem } from '@types';

export interface Props {
  data: Pick<
    MemeSwipeableItem,
    'blurhash' | 'contentUrl' | 'shareWith' | 'type' | 'id'
  >;
  isFirst: boolean;
  swipeCutoffX: number;
  swipeCutoffY: number;
  onSharePress: () => void;
  hideButtons?: boolean;
}
