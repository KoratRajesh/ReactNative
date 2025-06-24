import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { useQueryClient } from '@providers';
import { useSignInStatus } from './auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  state: any;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useVideoPlayQuery = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const memeVideoPlay = useQuery({
    queryKey: QueryKeyGenerator.NavigationState(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      if (previousData) {
        return previousData;
      } else {
        return {
          state: [],
        };
      }
    },
    enabled: isSignedIn,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch navigation state'),
      });
    },
    ...options,
  });

  return memeVideoPlay;
};

export default useVideoPlayQuery;
export type { QueryData as VideoPlayQueryData };
