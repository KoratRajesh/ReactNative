import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getSwipeableContent } from '@api';
import { Logger, QueryKeyGenerator, Queue } from '@utils';

import { MemeSwipeableItem, PromoSwipeableItem } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SwipeableItem = MemeSwipeableItem | PromoSwipeableItem;

type QueryData = {
  queue: Queue<SwipeableItem>;
  isFinalSuggestion: boolean;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

/**
 * TODO: Evaluate whether a simpler data structure can be used to store the data instead
 * of a map of queue of objects (as creating, updating, and deleting might be too much
 * work on lower-end devices)
 */
const useSwipeableContent = <T = QueryData>(options?: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const memeSeedsQuery = useQuery({
    queryKey: QueryKeyGenerator.SwipeableMemes(),
    queryFn: async ({ queryKey, signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { isLastBatch, list } = await getSwipeableContent({
        authToken,
        abortSignal: signal,
      });
      const previousData = queryClient.getQueryData<QueryData>(queryKey);

      // TODO: Handle de-duplication.
      if (previousData) {
        const queue = previousData.queue;
        if (!queue) {
          throw new Error(
            'Content/meme queue inside previously saved data was not found!'
          );
        }

        queue.addItems(list);
        return {
          queue: new Queue(queue),
          isFinalSuggestion: isLastBatch,
        };
      } else {
        const dataQueue = new Queue(list);
        return {
          queue: new Queue(dataQueue),
          isFinalSuggestion: isLastBatch,
        };
      }
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes', { cause: error }),
      });
    },
    ...options,
  });

  return memeSeedsQuery;
};

export default useSwipeableContent;
export type { QueryData as SwipeableContentQueryData };
