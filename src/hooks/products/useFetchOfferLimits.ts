import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getOfferTriggerLimits } from '@api';
import { useQueryClient } from '@providers';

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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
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
