import { UnregisteredWatchlistItem } from '@types';

export type WatchlistPreferenceRef = {
  onSubmit: () => void;
  getWatchlistItems: () => Map<number, UnregisteredWatchlistItem>;
};

export type Props = {
  onSuccess?: () => void;
};
