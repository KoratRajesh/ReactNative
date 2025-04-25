import { UnregisteredWatchlistItem } from '@types';
import { WatchlistItem } from '../../types';

export interface Props {
  selectedItems: Map<number, WatchlistItem>;
  onAdd: (mediaItem: WatchlistItem) => void;
  onRemove: (item: UnregisteredWatchlistItem) => void;
  maxItemsCount: number;
  flow: string;
}

export interface TileProps {
  isSelected: boolean;
  name: string;
  posterUrl: string;
  onPress?: () => void;
}
