// fetchAvailableItems
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchReferralCard } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof fetchReferralCard>>;
type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchReferralCard = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const fetchAvailableItemsQuery = useQuery({
    queryKey: QueryKeyGenerator.ReferralCard(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { data } = await fetchReferralCard({ authToken });
      return data;
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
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

export default useFetchReferralCard;
