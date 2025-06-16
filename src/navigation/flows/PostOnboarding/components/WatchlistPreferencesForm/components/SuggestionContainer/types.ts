import { UnregisteredArtist, WatchlistItem } from '@types';
import { WatchlistItem as WatchlistItemModified } from '../../types';

export type Props = {
  onAdd: (item: WatchlistItemModified) => void;
  flow: string;
  items: Map<string | number, UnregisteredArtist | WatchlistItemModified>;
};

export type WatchlistCopy = WatchlistItem & { isSelected: boolean };

export type SuggestionRef = {
  onRemoveItem: (item: WatchlistCopy) => void;
};
