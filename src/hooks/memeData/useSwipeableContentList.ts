import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getSwipeableContent } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

import { MemeSwipeableItem, PromoSwipeableItem } from '@types';

const REQUEST_RETRY_COUNT = Constants.expoConfig.extra.requestRetryCount;

type SwipeableItem = MemeSwipeableItem | PromoSwipeableItem;
type SwipeableContentList = SwipeableItem[];
type Options = Omit<
  UseQueryOptions<
    SwipeableContentList,
    unknown,
    SwipeableContentList,
    string[]
  >,
  'queryKey' | 'queryFn' | 'cacheTime'
>;

const useSwipeableContentList = (options?: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const memeSeedsQuery = useQuery({
    queryKey: QueryKeyGenerator.SwipeableMemes(),
    queryFn: async ({ queryKey }) => {
      const dataList = await getSwipeableContent({ authToken });
      const previousData: SwipeableContentList =
        queryClient.getQueryData(queryKey);

      // TODO: Handle de-duplication.
      if (previousData) {
        return [...previousData, ...dataList];
      } else {
        return dataList;
      }
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) =>
      Logger.error({
        error: new Error('Failed to fetch swipeable memes', { cause: error }),
      }),
    ...options,
  });

  return memeSeedsQuery;
};

export { useSwipeableContentList };
export type { SwipeableContentList };
