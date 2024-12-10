import { InitWatchlist } from '@types';

export interface ItemRowProps {
  items: InitWatchlist[];
  maxItemsCount: number;
  onClick: (item: InitWatchlist) => void;
  selectedItems: Set<number | string>;
}
