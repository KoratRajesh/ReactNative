import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getSchmoozedYouBucketedMatches } from '@api';

type APIResponse = Awaited<ReturnType<typeof getSchmoozedYouBucketedMatches>>;
type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useSchmoozedYouMatchesV2 = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const query = useQuery({
    queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { data } = await getSchmoozedYouBucketedMatches({
        authToken: authToken,
        refresh_buckets: [0],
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

  return query;
};

export default useSchmoozedYouMatchesV2;
export type { QueryData as SchmoozedYouMatchesV2QueryData };
