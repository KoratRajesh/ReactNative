import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { createCSTicket } from '@api';
import { useQueryClient } from '@providers';

type ApiType = typeof createCSTicket;
type ApiParams = Parameters<ApiType>[0];
type QueryData = {
  payload: Omit<ApiParams, 'authToken'>;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchCsFaqs = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const queryClient = useQueryClient();
  const fetchTagsQuery = useQuery({
    queryKey: QueryKeyGenerator.CreateTicketLocalCache(),
    queryFn: async () => {
      const oldData = queryClient.getQueryData<QueryData>(
        QueryKeyGenerator.CreateTicketLocalCache()
      );
      return { payload: oldData?.payload };
    },
    enabled: true,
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

  return fetchTagsQuery;
};

export default useFetchCsFaqs;
export { QueryData as CreateTicketLocalCacheData };
