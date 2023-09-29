import type { Artist, UnregisteredArtist } from '@types';

export interface Props {
  initialItems: Map<string, UnregisteredArtist>;
  maxItemsCount: number;
  onAdd: (item: UnregisteredArtist) => void;
  onRemove: (item: UnregisteredArtist) => void;
}

export interface ItemRowProps {
  items: Map<string, UnregisteredArtist>;
  maxItemsCount: number;
  onRemove: (item: Artist) => void;
}
