import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { getServerTimestamp } from '@api';

// import { useAuth, useSignInStatus } from '../auth';

type APIResponse = Awaited<ReturnType<typeof getServerTimestamp>>;
type QueryData = APIResponse;

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useServerTimestampQuery = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  //   const authToken = useAuth((auth) => auth.token);
  //   const { isSignedIn } = useSignInStatus();
  //   if (!authToken) {
  //     throw new Error('User not authenticated');
  //   }
  const initQuery = useQuery({
    queryKey: QueryKeyGenerator.ServerTimestampData(),
    queryFn: async () => {
      const time = new Date().getTime();

      const data = await getServerTimestamp();

      if (data) {
        primitiveStorage.set(
          MetaInfoStorageKeys.ServerTimestampDelta,
          data - time - 100
        );
      }
      return data;
    },
    cacheTime: Infinity,
    enabled: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    onError: (error: Error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch server timestamp'),
      });
    },
    ...options,
  });

  return initQuery;
};

export default useServerTimestampQuery;
