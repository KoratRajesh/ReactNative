import type { UnregisteredWatchlistItem } from '@types';

export interface Props {
  selectedItems: Map<number, UnregisteredWatchlistItem>;
  onAdd: (mediaItem: UnregisteredWatchlistItem) => void;
}

export interface TileProps {
  isSelected: boolean;
  name: string;
  posterUrl: string;
  onPress?: () => void;
}
