import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { useAuth, useSignInStatus } from '../auth';

import { searchCustomerSupportFaq } from '@api';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

type APIResponse = Awaited<ReturnType<typeof searchCustomerSupportFaq>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  query: string;
}

const useSearchCsFaq = <T = QueryData>({
  query,
  onError,
  enabled = false,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const fetchSessionQuery = useQuery({
    queryKey: QueryKeyGenerator.CsFaqsSearch(query),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await searchCustomerSupportFaq({
        authToken,
        query,
      });
      return data;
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
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return fetchSessionQuery;
};

export default useSearchCsFaq;
export { QueryData as SearchCsFaqData };
