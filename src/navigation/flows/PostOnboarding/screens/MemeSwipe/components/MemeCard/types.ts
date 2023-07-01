import type { MemeSwipeableItem } from '@types';

export interface Props {
  data: Pick<
    MemeSwipeableItem,
    'blurhash' | 'contentUrl' | 'shareWith' | 'type'
  >;
  isFirst: boolean;
  swipeCutoffX: number;
  swipeCutoffY: number;
  onSharePress: () => void;
  hideButtons?: boolean;
}
