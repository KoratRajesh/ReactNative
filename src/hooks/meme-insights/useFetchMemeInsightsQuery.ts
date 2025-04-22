import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getAllInsightsV2 } from '@api';
import { FetchInsightsPayload } from '@api/v1/posts/types';

// const REQUEST_RETRY_COUNT: number =
//   Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof getAllInsightsV2>>;
type QueryData = APIResponse;
type MemeInsightData = QueryData['insights'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  params?: FetchInsightsPayload;
}

const useFetchMemeInsightsQuery = <T = QueryData>({
  onError,
  params,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const memeInsightsQuery = useQuery({
    queryKey: QueryKeyGenerator.MemeInsights(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getAllInsightsV2({
        cursor: params?.cursor,
        direction: params?.direction,
        insights_type: params?.insights_type,
        limit: params?.limit,
      });
      return data;
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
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

  return memeInsightsQuery;
};

export { MemeInsightData, QueryData as MemeInsightQueryData };

export default useFetchMemeInsightsQuery;
