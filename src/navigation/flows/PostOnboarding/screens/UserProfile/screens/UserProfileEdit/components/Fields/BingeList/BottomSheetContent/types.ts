import type { UnregisteredWatchlistItem } from '@types';

export interface Props {
  initialItems: Map<number, UnregisteredWatchlistItem>;
  maxItemsCount: number;
  onSave: (items: Map<number, UnregisteredWatchlistItem>) => void;
}

export interface ItemRowProps {
  items: Map<number, UnregisteredWatchlistItem>;
  maxItemsCount: number;
  onRemove: (UnregisteredWatchlistItem) => void;
}
