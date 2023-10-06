import {
  UnregisteredArtist,
  UnregisteredWatchlistItem,
  WatchlistItem,
} from '@types';

export type Props = {
  onAdd: (item: UnregisteredArtist | UnregisteredWatchlistItem) => void;
  items: Map<string | number, UnregisteredArtist | UnregisteredWatchlistItem>;
  screenName: 'watchList' | 'artists';
};

export type WatchlistCopy = WatchlistItem & { isSelected: boolean };

export type SuggestionRef = {
  onRemoveItem: (item: WatchlistCopy) => void;
};
