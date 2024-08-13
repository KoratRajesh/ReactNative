import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getOfferTriggerLimits } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof getOfferTriggerLimits>>;
export type QueryData = APIResponse['data'] & { idsRef: Set<number> };
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchAIConsumedProducts = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: QueryKeyGenerator.OfferLimits(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const prevData = queryClient.getQueryData<QueryData>(
        QueryKeyGenerator.OfferLimits()
      );

      const { data } = await getOfferTriggerLimits({
        authToken,
      });
      return { ...data, idsRef: prevData ? prevData.idsRef : new Set() };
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

  return query;
};

export default useFetchAIConsumedProducts;
export type { QueryData as OfferLimitsData };
