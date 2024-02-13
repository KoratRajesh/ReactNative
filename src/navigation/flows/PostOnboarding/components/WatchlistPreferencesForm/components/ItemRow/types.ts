import { UnregisteredWatchlistItem, WatchlistItem } from '@types';

export interface ItemRowProps {
  items: Map<number, UnregisteredWatchlistItem>;
  maxItemsCount: number;
  onRemove: (item: WatchlistItem) => void;
  onPress: () => void;
}
