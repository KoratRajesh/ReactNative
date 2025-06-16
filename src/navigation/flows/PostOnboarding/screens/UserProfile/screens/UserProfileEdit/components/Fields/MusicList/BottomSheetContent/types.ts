import type { Artist, UnregisteredArtist } from '@types';

export interface Props {
  initialItems: Map<string, UnregisteredArtist>;
  maxItemsCount: number;
  onSave: (items: Map<string, UnregisteredArtist>) => void;
}

export interface ItemRowProps {
  items: Map<string, UnregisteredArtist>;
  maxItemsCount: number;
  onRemove: (item: Artist) => void;
}
