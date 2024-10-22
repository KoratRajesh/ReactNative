import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '@hooks/auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  [key: string]: {
    is_enabled: boolean;
    enabled_at: number;
  };
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useAvailableNotificationCentreTopics = <T = QueryData>(
  options?: Options<T>
) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const communitiesQuery = useQuery({
    queryKey: QueryKeyGenerator.NotificationCenterTopics(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      if (previousData) {
        return previousData;
      } else {
        return {};
      }
    },
    enabled: isSignedIn,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error(
          'Failed to fetch available notification centre topics'
        ),
      });
    },
    ...options,
  });

  return communitiesQuery;
};

export default useAvailableNotificationCentreTopics;
export type { QueryData as AvailableNotificationCentreTopicsQueryData };
