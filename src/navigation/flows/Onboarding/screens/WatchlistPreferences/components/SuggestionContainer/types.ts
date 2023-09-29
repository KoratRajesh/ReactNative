import { UnregisteredArtist, UnregisteredWatchlistItem } from '@types';

export type Props = {
  onAdd: (item: UnregisteredArtist | UnregisteredWatchlistItem) => void;
  items: Map<string | number, UnregisteredArtist | UnregisteredWatchlistItem>;
  screenName: 'watchList' | 'artists';
};
