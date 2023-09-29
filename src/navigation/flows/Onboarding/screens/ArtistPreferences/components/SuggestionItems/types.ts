import { Artist, UnregisteredArtist } from '@types';

export interface ItemRowProps {
  items: UnregisteredArtist[];
  maxItemsCount: number;
  onClick: (item: Artist) => void;
}
