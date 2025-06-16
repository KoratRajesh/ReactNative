import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import Constants from 'expo-constants';
import { UnregisteredWatchlistItem } from '@types';
import { searchMedia } from '@api';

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
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const mediaSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.MediaSearch(searchTerm),
    queryFn: async () => {
      const { mediaList } = await searchMedia({
        searchTerm: searchTerm.trim(),
        authToken: authToken ?? '',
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
        error: new Error('Failed to fetch shows/movies list'),
      });
    },
    ...options,
  });

  return mediaSearchQuery;
};

export default useMediaSearchQuery;
