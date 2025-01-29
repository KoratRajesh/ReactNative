import type { WatchlistItem } from '@types';

export interface Props {
  data: Pick<WatchlistItem, 'externalId' | 'name' | 'thumbnailUrl'>[];
  matchType?: 'pending' | 'schmooze';
  variant: 'blue' | 'green';
  showEmptyState?: boolean;
  onAddItem?: () => void;
}
