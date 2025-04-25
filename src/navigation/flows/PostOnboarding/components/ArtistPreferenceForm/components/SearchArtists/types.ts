import type { Artist } from '@types';
import { ArtistItem } from '../../types';

export interface Props {
  initialItems: Map<string, ArtistItem>;
  maxItemsCount: number;
  onAdd: (item: ArtistItem) => void;
  onRemove: (item: ArtistItem) => void;
  onScreenPress: () => void;
  flow: string;
}

export interface ItemRowProps {
  items: Map<string, ArtistItem>;
  maxItemsCount: number;
  onRemove: (item: Artist) => void;
}
