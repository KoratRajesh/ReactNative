import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getSyFilters } from '@api';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

type APIResponse = Awaited<ReturnType<typeof getSyFilters>>;
type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchSYFilters = <T = QueryData>({
  onError,
  enabled = true,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const fetchTagsQuery = useQuery({
    queryKey: QueryKeyGenerator.SyFilters(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getSyFilters({ authToken });
      primitiveStorage.set(
        MetaInfoStorageKeys.SYVerificationCheck,
        data.data.onlyVerifiedProfiles
      );

      return data.data;
    },
    enabled: isSignedIn && enabled,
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
    // initialData: getSYFiltersFromStorage,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return fetchTagsQuery;
};

export default useFetchSYFilters;
export { QueryData as SYFiltersData };
