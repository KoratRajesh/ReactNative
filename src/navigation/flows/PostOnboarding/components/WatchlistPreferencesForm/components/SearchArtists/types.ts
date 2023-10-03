import type { Artist, UnregisteredWatchlistItem } from '@types';

export interface Props {
  initialItems: Map<number, UnregisteredWatchlistItem>;
  maxItemsCount: number;
  onAdd: (item: UnregisteredWatchlistItem) => void;
  onRemove: (item: UnregisteredWatchlistItem) => void;
}

export interface ItemRowProps {
  items: Map<number, UnregisteredWatchlistItem>;
  maxItemsCount: number;
  onRemove: (item: Artist) => void;
}
