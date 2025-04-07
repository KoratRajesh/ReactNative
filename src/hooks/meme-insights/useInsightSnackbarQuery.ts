import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  showSnackbar: boolean;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useInsightSnackbarQuery = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const memeVideoPlay = useQuery({
    queryKey: QueryKeyGenerator.InsightSnackbar(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      if (previousData) {
        return previousData;
      } else {
        return {
          showSnackbar: false,
        };
      }
    },
    enabled: isSignedIn,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {},
    ...options,
  });

  return memeVideoPlay;
};

export default useInsightSnackbarQuery;
