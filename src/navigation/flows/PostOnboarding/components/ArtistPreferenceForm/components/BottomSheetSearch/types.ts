import { Artist } from '@types';
import { ArtistItem } from '../../types';

export interface Props {
  selectedItems: Map<string, ArtistItem>;
  onAdd: (mediaItem: ArtistItem) => void;
  onScreenPress: () => void;
  onRemove: (item: Artist) => void;
  maxItemsCount: number;
  flow: string;
}

export interface TileProps {
  isSelected: boolean;
  name: string;
  posterUrl: string;
  onPress?: () => void;
}
