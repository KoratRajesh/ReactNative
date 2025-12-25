import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { MatchProfile } from '@types';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type QueryData = {
  [id: number]: MatchProfile;
};

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useGetProfileFullData = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: QueryKeyGenerator.ProfileFullData(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      return previousData ?? {};
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes'),
      });
    },
    ...options,
  });
  return query;
};

export default useGetProfileFullData;
export { QueryData as ProfileFullData };
