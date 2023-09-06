import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getMatchEquation } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { MemeSwipeCountManager } from '@managers';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof getMatchEquation>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useMatchEquationQuery = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const matchEquationQuery = useQuery({
    queryKey: QueryKeyGenerator.MatchEquation(),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { equation } = await getMatchEquation({
        authToken,
        abortSignal: signal,
      });
      return { equation };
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
    onSuccess: () => {
      MemeSwipeCountManager.reset();
    },
    ...options,
  });

  return matchEquationQuery;
};

export default useMatchEquationQuery;
