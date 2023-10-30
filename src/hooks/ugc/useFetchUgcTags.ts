import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { fetchUgcTags } from '../../api';

import { Logger, QueryKeyGenerator } from '../../utils';
import { Tag } from '@types';
import { useAuth, useSignInStatus } from '../auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

interface Options<TData>
  extends Omit<
    UseQueryOptions<Tag[], unknown, TData>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: Tag[]) => TData;
}

const useFetchUgcTags = <T = Tag[]>({
  onError,
  ...options
}: Options<T> = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const fetchTagsQuery = useQuery({
    queryKey: QueryKeyGenerator.UgcTags(),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await fetchUgcTags({
        authToken,
        abortSignal: signal,
      });
      return data;
    },
    cacheTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch self tags data', { cause: error }),
      });
    },
    ...options,
  });

  return fetchTagsQuery;
};

export default useFetchUgcTags;
