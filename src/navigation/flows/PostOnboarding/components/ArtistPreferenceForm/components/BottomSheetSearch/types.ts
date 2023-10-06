import { ArtistItem } from '../../types';

export interface Props {
  selectedItems: Map<string, ArtistItem>;
  onAdd: (mediaItem: ArtistItem) => void;
}

export interface TileProps {
  isSelected: boolean;
  name: string;
  posterUrl: string;
  onPress?: () => void;
}
