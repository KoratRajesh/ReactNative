import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getPostMetrics } from '@api/v1';

type APIResponse = Awaited<ReturnType<typeof getPostMetrics>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

type PostMetrics = {
  bookmarkCount: number;
  shareCount: number;
};

const usePostMetricsQuery = <T = QueryData>({
  postId,
  enabled,
  onError,
  ...options
}: Options<T> & { postId: number; enabled: boolean }) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const postMetricsQuery = useQuery({
    queryKey: QueryKeyGenerator.PostMetrics(postId),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await getPostMetrics({ authToken, postId });
      return data;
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
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    onSuccess: () => {},
    ...options,
  });

  return postMetricsQuery;
};

export default usePostMetricsQuery;
export type { PostMetrics };
