import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getSwipeableContent } from '@api';
import { Logger, QueryKeyGenerator, Queue } from '@utils';

import { MemeSwipeableItem, PromoSwipeableItem } from '@types';

const REQUEST_RETRY_COUNT = Constants.expoConfig.extra.requestRetryCount;

type SwipeableItem = MemeSwipeableItem | PromoSwipeableItem;
type SwipeableContentQueue = Queue<SwipeableItem>;
type Options = Omit<
  UseQueryOptions<
    SwipeableContentQueue,
    unknown,
    SwipeableContentQueue,
    string[]
  >,
  'queryKey' | 'queryFn' | 'cacheTime'
>;

const useSwipeableContentQueue = (options?: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const memeSeedsQuery = useQuery({
    queryKey: QueryKeyGenerator.SwipeableMemes(),
    queryFn: async ({ queryKey }) => {
      const dataList = await getSwipeableContent({ authToken });
      const previousDataQueue: SwipeableContentQueue =
        queryClient.getQueryData(queryKey);

      // TODO: Handle de-duplication.
      if (previousDataQueue) {
        previousDataQueue.addItems(dataList);
        return previousDataQueue;
      } else {
        const dataQueue = new Queue(dataList);
        return dataQueue;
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

export { useSwipeableContentQueue };
export type { SwipeableContentQueue };
