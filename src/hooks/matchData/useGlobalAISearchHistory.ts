import {
  UseInfiniteQueryOptions,
  useInfiniteQuery,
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
import { useCallback } from 'react';

type APIResponse = Awaited<ReturnType<typeof getAIGlobalSearchHistory>>;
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

const useGlobalAISearchHistory = ({
  limit = 10,
  onError,
  onSuccess,
  enabled = true,
  ...options
}: Options) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const fetchSessionQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.AIGlobalSearchHistory(),
    queryFn: async ({ pageParam = 0 }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const newData = await getAIGlobalSearchHistory({
        limit,
        offset: pageParam,
      });

      return newData;
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.searchHistory.length < limit) {
        return undefined;
      }

      const lastItem =
        lastPage.searchHistory[lastPage.searchHistory.length - 1];
      return lastItem?.id ? parseInt(lastItem.id, 10) : undefined;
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

  const deleteSearchHistory = useCallback(
    async (queryId: string) => {
      await getAIGlobalSearchHistory({
        queryId,
      });

      queryClient.setQueryData<{ pages: QueryData[]; pageParams: unknown[] }>(
        QueryKeyGenerator.AIGlobalSearchHistory(),
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              searchHistory: page.searchHistory.filter(
                (item) => item.id !== queryId
              ),
            })),
          };
        }
      );
    },
    [queryClient]
  );

  return {
    ...fetchSessionQuery,
    deleteSearchHistory,
  };
};

export type AIGlobalSearchHistoryQueryData = Awaited<
  ReturnType<typeof getAIGlobalSearchHistory>
>;

export default useGlobalAISearchHistory;
