import { Artist, UnregisteredArtist } from '@types';

export interface ItemRowProps {
  items: Map<string, UnregisteredArtist>;
  maxItemsCount: number;
  onRemove: (item: Artist) => void;
  onPress: () => void;
}
