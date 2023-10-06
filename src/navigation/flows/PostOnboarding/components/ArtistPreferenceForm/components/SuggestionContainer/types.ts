import { Artist, UnregisteredArtist, UnregisteredWatchlistItem } from '@types';

export type Props = {
  onAdd: (item: UnregisteredArtist | UnregisteredWatchlistItem) => void;
  items: Map<string | number, UnregisteredArtist | UnregisteredWatchlistItem>;
  screenName: 'watchList' | 'artists';
};

export type ArtistsCopy = Artist & { isSelected: boolean };

export type SuggestionRef = {
  onRemoveItem: (item: ArtistsCopy) => void;
};
