import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useSignInStatus } from '../auth';

import { searchMedia } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

import { UnregisteredWatchlistItem } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type BaseOptions = Omit<
  UseQueryOptions<
    UnregisteredWatchlistItem[],
    unknown,
    UnregisteredWatchlistItem[],
    string[]
  >,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  searchTerm: string;
}

const useMediaSearchQuery = ({ searchTerm, onError, ...options }: Options) => {
  const { isSignedIn } = useSignInStatus();

  const mediaSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.MediaSearch(searchTerm),
    queryFn: async ({ signal }) => {
      const { mediaList } = await searchMedia({
        searchTerm,
        abortSignal: signal,
      });

      return mediaList;
    },
    enabled: isSignedIn && searchTerm.length > 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch shows/movies list', { cause: error }),
      });
    },
    ...options,
  });

  return mediaSearchQuery;
};

export default useMediaSearchQuery;
