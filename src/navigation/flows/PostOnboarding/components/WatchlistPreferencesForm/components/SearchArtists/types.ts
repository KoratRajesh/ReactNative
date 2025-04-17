import type { Artist } from '@types';
import { WatchlistItem } from '../../types';

export interface Props {
  initialItems: Map<number, WatchlistItem>;
  maxItemsCount: number;
  onAdd: (item: WatchlistItem) => void;
  onRemove: (item: WatchlistItem) => void;
  flow: string;
}

export interface ItemRowProps {
  items: Map<number, WatchlistItem>;
  maxItemsCount: number;
  onRemove: (item: Artist) => void;
}
