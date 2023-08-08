// fetchAvailableItems
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchAvailableItems } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;
type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchAvailableItems = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const fetchAvailableItemsQuery = useQuery({
    queryKey: QueryKeyGenerator.AvailableItems(),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { data } = await fetchAvailableItems({
        authToken,
        abortSignal: signal,
      });
      return data;
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return fetchAvailableItemsQuery;
};

export default useFetchAvailableItems;
