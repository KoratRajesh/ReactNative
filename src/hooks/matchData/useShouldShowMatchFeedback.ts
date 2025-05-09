import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth';

import { getShouldShowMatchFeedback } from '@api';

type APIResponse = Awaited<ReturnType<typeof getShouldShowMatchFeedback>>;
type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  otherUserId: number | null;
  select?: (data: QueryData) => TData;
}

const useShouldShowMatchFeedback = <T = QueryData>({
  onError,
  otherUserId,
  ...options
}: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);

  const fetchTagsQuery = useQuery({
    queryKey: QueryKeyGenerator.ShowMatchFeedback(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (otherUserId == null) throw new Error('Invalid user ID');
      const data = await getShouldShowMatchFeedback({
        authToken,
        otherUserId,
      });
      return data.data;
    },
    enabled: false, //prevents auto-run on mount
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

export default useShouldShowMatchFeedback;
export { QueryData as ShowMatchFeedbackData };
