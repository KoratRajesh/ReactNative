import { InitWatchlist } from '@types';

export interface ItemRowProps {
  items: InitWatchlist[];
  onClick: (item: InitWatchlist) => void;
  selectedItems: Set<number | string>;
}

export type PlusButtonProps = {
  onClickItem: () => void;
};
