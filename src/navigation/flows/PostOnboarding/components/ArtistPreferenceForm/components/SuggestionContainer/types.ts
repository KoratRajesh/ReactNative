import { Artist, UnregisteredWatchlistItem } from '@types';
import { ArtistItem } from '../../types';

export type Props = {
  onAdd: (item: ArtistItem | UnregisteredWatchlistItem) => void;
  items: Map<string | number, ArtistItem | UnregisteredWatchlistItem>;
  flow: string;
  screenName: 'watchList' | 'artists';
};

export type ArtistsCopy = Artist & { isSelected: boolean };

export type SuggestionRef = {
  onRemoveItem: (item: ArtistsCopy) => void;
  shuffleCount: number;
};
