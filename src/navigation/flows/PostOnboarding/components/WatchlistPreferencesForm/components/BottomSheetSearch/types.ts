import { WatchlistItem } from '../../types';

export interface Props {
  selectedItems: Map<number, WatchlistItem>;
  onAdd: (mediaItem: WatchlistItem) => void;
}

export interface TileProps {
  isSelected: boolean;
  name: string;
  posterUrl: string;
  onPress?: () => void;
}
