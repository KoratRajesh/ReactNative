import { UnregisteredWatchlistItem } from '@types';

export type WatchlistPreferenceRef = {
  onSubmit: () => void;
  getWatchlistItems: () => Map<number, UnregisteredWatchlistItem>;
};

export type WatchlistItem = UnregisteredWatchlistItem & {
  selectedFrom: 'search' | 'suggestion' | 'initial';
};

export type Props = {
  onSuccess?: () => void;
  flow: string;
  handleCountChange: (
    mapSize: number,
    items: Map<number, WatchlistItem>
  ) => void;
  hideHeader?: boolean;
};
