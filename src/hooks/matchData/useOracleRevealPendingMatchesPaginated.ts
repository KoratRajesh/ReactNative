import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import {
  UseInfiniteQueryOptions,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getOracleRevealPendingMatchesPaginated } from '@api';

type APIResponse = Awaited<
  ReturnType<typeof getOracleRevealPendingMatchesPaginated>
>;
type QueryData = APIResponse;

interface Options
  extends Omit<
    UseInfiniteQueryOptions<QueryData, unknown, QueryData, QueryData, string[]>,
    | 'queryKey'
    | 'queryFn'
    | 'cacheTime'
    | 'select'
    | 'getNextPageParam'
    | 'getPreviousPageParam'
  > {
  limit?: number;
}

const useOracleRevealPendingMatchesPaginated = ({
  limit = 20,
  onError,
  onSuccess,
  enabled = true,
  ...options
}: Options) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const fetchSessionQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.OracleRevealPendingMatches(),
    queryFn: async ({ pageParam = 0 }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const newData = await getOracleRevealPendingMatchesPaginated({
        limit,
        offset: pageParam,
      });

      return newData;
    },
    getNextPageParam: (lastPage, allPages) => {
      const currentCount = allPages.flatMap((p) => p.pendingMatches).length;
      if (currentCount < lastPage.pendingMatchesCountTotal) {
        return currentCount;
      }
      return undefined;
    },
    enabled: enabled && isSignedIn,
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
        onError(error as Error);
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

  return fetchSessionQuery;
};

export type OracleRevealPendingMatchesPaginatedQueryData = Awaited<
  ReturnType<typeof getOracleRevealPendingMatchesPaginated>
>;

export default useOracleRevealPendingMatchesPaginated;
