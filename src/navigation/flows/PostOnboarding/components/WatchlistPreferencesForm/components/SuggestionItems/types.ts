import { WatchlistCopy } from '../SuggestionContainer/types';

export interface ItemRowProps {
  items: WatchlistCopy[];
  maxItemsCount: number;
  onClick: (item: WatchlistCopy) => void;
}
