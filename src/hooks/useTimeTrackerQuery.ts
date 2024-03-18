import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { useQueryClient } from '@providers';
import { Logger, QueryKeyGenerator } from '@utils';
import { AnalyticsManager } from '@managers';

export type QueryData = {
  sessionId: string;
  total_time: number;
  time_split_map: Record<string, number>;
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
  const sessionId = AnalyticsManager.sessionId

  const timeTrackerQuery = useQuery({
    queryKey: QueryKeyGenerator.TimeTracker(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      if (previousData) {
        return previousData;
      } else {
        return {
          sessionId,
          total_time: 0,
          time_split_map: {},
        };
      }
    },
    enabled: true,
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
