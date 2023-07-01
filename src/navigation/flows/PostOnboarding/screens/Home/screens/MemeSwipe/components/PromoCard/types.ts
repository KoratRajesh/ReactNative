import type { PromoSwipeableItem } from '@types';

export interface Props {
  data: Pick<
    PromoSwipeableItem,
    'blurhash' | 'contentUrl' | 'promoData' | 'type'
  >;
  isFirst: boolean;
}
