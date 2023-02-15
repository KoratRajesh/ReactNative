import type { UnregisteredArtist } from '@types';

export interface Props {
  selectedItems: Map<string, UnregisteredArtist>;
  onAdd: (mediaItem: UnregisteredArtist) => void;
}

export interface TileProps {
  isSelected: boolean;
  name: string;
  posterUrl: string;
  onPress?: () => void;
}
