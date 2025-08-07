import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getTwoXMemePendingMatches } from '@api';

type APIResponse = Awaited<ReturnType<typeof getTwoXMemePendingMatches>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useTwoXMemePendingMatches = <T = QueryData>({
  onError,
  onSuccess,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const pendingMatchQuery = useQuery({
    queryKey: QueryKeyGenerator.TwoXMemePendingMatches(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await getTwoXMemePendingMatches({
        authToken,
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
    onError: (error) => {
      if (onError) {
        onError(error);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data) => {
      if (onSuccess) {
        onSuccess(data);
      }
    },
    ...options,
  });

  return pendingMatchQuery;
};

export default useTwoXMemePendingMatches;
export type { QueryData as TwoXMemeMatchQueryData };
