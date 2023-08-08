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
  const tempAuthToken =
    'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpYXQiOjE2OTE1MDM5MTksImV4cCI6MTcwNzU3NDMxOSwicHJvdmlkZXJfbWV0YSI6ImtvdXNoaWttc3Jpbml2YXNAZ21haWwuY29tIiwidXNlcl9pZCI6MTMzNDE0LCJpc19hZG1pbiI6ZmFsc2V9.Jda6sJnGnbFOTA40bccfCMbS0cCmhz0DLJNru6vhCN4';

  const fetchAvailableItemsQuery = useQuery({
    queryKey: QueryKeyGenerator.AvailableItems(),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { data } = await fetchAvailableItems({
        authToken: tempAuthToken,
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
