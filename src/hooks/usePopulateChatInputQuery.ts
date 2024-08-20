import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { useQueryClient } from '@providers';
import { useSignInStatus } from './auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  text: string;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const usePopulateChatInputQuery = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const interventionQuery = useQuery({
    queryKey: QueryKeyGenerator.PopulateChatInput(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);

      // TODO: Handle de-duplication.
      if (previousData) {
        return previousData;
      } else {
        return null;
      }
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes'),
      });
    },
    ...options,
  });

  return interventionQuery;
};

export default usePopulateChatInputQuery;
