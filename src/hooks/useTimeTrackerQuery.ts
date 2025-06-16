import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { useQueryClient } from '@providers';
import { Logger, QueryKeyGenerator } from '@utils';

export type QueryData = {
  sessionId: string;
  totalTime: number;
  timeSplitMap: Record<string, number>;
  latestScreen: string;
  startTime?: number;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useTimeTrackerQuery = <T = QueryData>(options?: Options<T>) => {
  const queryClient = useQueryClient();

  const timeTrackerQuery = useQuery({
    queryKey: QueryKeyGenerator.TimeTracker(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      if (previousData) {
        return previousData;
      } else {
        return null;
      }
    },
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes'),
      });
    },
    ...options,
  });

  return timeTrackerQuery;
};

export default useTimeTrackerQuery;
export type { QueryData as TimeTrackerQueryData };
