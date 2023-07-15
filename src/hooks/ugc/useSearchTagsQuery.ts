import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { searchTags } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = Awaited<ReturnType<typeof searchTags>>;

type BaseOptions = Omit<
  UseQueryOptions<ApiReturnType, unknown, ApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  query: string;
}

const useSearchTagsQuery = ({ query, onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const ugcTagSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.UgcTagsSearch(query),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await searchTags({
        authToken,
        query,
        abortSignal: signal,
        limit: 20,
      });

      return [...data, { id: -new Date().valueOf(), name: query }];
    },
    enabled: isSignedIn && query.length > 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch tags list', { cause: error }),
      });
    },
    ...options,
  });

  return ugcTagSearchQuery;
};

export default useSearchTagsQuery;
