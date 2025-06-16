import { Artist } from '@types';
import { ArtistsCopy } from '../SuggestionContainer/types';

export interface ItemRowProps {
  items: ArtistsCopy[];
  maxItemsCount: number;
  onClick: (item: Artist) => void;
}
