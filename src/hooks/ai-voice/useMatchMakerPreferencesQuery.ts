import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getMatchMakerPreferences } from '@api';

type APIResponse = Awaited<ReturnType<typeof getMatchMakerPreferences>>;
type QueryData = APIResponse;

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime'
  > {
  select?: (data: QueryData) => TData;
}

export const useMatchMakerPreferencesQuery = <T = QueryData>(
  options?: Options<T>
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  return useQuery({
    queryKey: QueryKeyGenerator.MatchMakerPreferences(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return await getMatchMakerPreferences(authToken);
    },
    enabled: isSignedIn && !!authToken,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    cacheTime: Infinity,
    retry: (count: number, error: Error) => retryCondition(count, error),
    retryDelay: (failureCount: number, error: Error) =>
      retryDelayCondition(failureCount, error),
    onError: (error: unknown) => {
      Logger.error({ error: error as Error });
    },
    ...options,
  });
};
