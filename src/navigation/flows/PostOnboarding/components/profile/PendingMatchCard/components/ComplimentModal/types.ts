import { RegisteredWatchlistItem } from '@types';

export type Props = {
  bingeList: RegisteredWatchlistItem[];
  name: string;
  closeModal: () => void;
};
