import { UnregisteredWatchlistItem, WatchlistItem } from '@types';

export interface ItemRowProps {
  items: UnregisteredWatchlistItem[];
  maxItemsCount: number;
  onClick: (item: WatchlistItem) => void;
}
