import {
  UseQueryOptions,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { getAIGlobalSearchHistory } from '@api';

type APIResponse = Awaited<ReturnType<typeof getAIGlobalSearchHistory>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  queryId?: string;
  limit?: number;
  offset?: number;
  isPaginating?: boolean; // Flag to indicate if this is a pagination request
}

const useGlobalAISearchHistory = <T = QueryData>({
  queryId,
  limit,
  offset,
  isPaginating = false,
  onError,
  onSuccess,
  enabled = false,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const fetchSessionQuery = useQuery({
    queryKey: QueryKeyGenerator.AIGlobalSearchHistory(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const newData = await getAIGlobalSearchHistory({
        queryId,
        limit,
        offset,
      });

      // If this is a DELETE operation, update cache to remove the deleted item
      if (queryId) {
        const existingData = queryClient.getQueryData<QueryData>(
          QueryKeyGenerator.AIGlobalSearchHistory()
        );

        if (existingData?.searchHistory) {
          const updatedData = {
            ...existingData,
            searchHistory: existingData.searchHistory.filter(
              (item) => item.id !== queryId
            ),
          };

          // Update cache immediately
          queryClient.setQueryData(
            QueryKeyGenerator.AIGlobalSearchHistory(),
            updatedData
          );

          return updatedData;
        }
      }

      // If paginating, merge with existing cache data
      if (isPaginating && offset) {
        const existingData = queryClient.getQueryData<QueryData>(
          QueryKeyGenerator.AIGlobalSearchHistory()
        );

        if (existingData?.searchHistory) {
          return {
            ...newData,
            searchHistory: [
              ...existingData.searchHistory,
              ...(newData.searchHistory || []),
            ],
          };
        }
      }

      return newData;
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
    onSuccess: (data) => {
      if (onSuccess) {
        onSuccess(data);
      }
    },
    ...options,
  });

  return fetchSessionQuery;
};
export type AIGlobalSearchHistoryQueryData = Awaited<
  ReturnType<typeof getAIGlobalSearchHistory>
>;
export default useGlobalAISearchHistory;
