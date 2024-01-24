import type { WatchlistItem } from '@types';

export interface Props {
  data: Pick<WatchlistItem, 'externalId' | 'name' | 'thumbnailUrl'>[];
  ownerName: string;
  variant: 'blue' | 'green';
}
