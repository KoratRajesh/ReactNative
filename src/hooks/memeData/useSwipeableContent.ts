import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { getSwipeableContent } from '@api';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { primitiveStorage } from '@storage';
import Constants from 'expo-constants';

type SwipeableItem = MemeSwipeableItem | PromoSwipeableItem;

type QueryData = {
  list: SwipeableItem[];
  previouslySwipedSet?: Set<number>;
  isFinalSuggestion: boolean;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}
const EXHAUST_BUCKET_SET = [
  'exhaustion_prompt_for_purchase',
  'exhaustion_with_enough_profiles',
  'exhaustion_without_profiles',
  'two_x_memes_exhausted',
  'user_per_day_exhaustion',
];
const useSwipeableContent = <T = QueryData>(options?: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();
  const clearAuthData = useAuth((auth) => auth.clearAuthData);
  const memeSeedsQuery = useQuery({
    queryKey: QueryKeyGenerator.SwipeableMemes(),
    queryFn: async ({ queryKey }) => {
      try {
        const oldQueryData = queryClient.getQueryData<QueryData>(queryKey);

        const memesInCache = oldQueryData?.list.length ?? 0;
        if (!authToken) {
          throw new Error('User not authenticated!');
        }
        let isLastBatch: boolean,
          list: (MemeSwipeableItem | PromoSwipeableItem)[];
        let shouldMakeApiCall = false;
        const cachedDataString = primitiveStorage.getString(
          'SWIPEABLE_MEMES_DATA'
        );
        if (cachedDataString) {
          const cachedData = JSON.parse(cachedDataString);
          if (
            cachedData?.list?.length >
              Constants.expoConfig?.extra?.renderedSwipeableMemesCount &&
            cachedData?.list?.findIndex((item) =>
              EXHAUST_BUCKET_SET.includes(item?.bucket)
            ) === -1
          ) {
            list = cachedData.list;
            isLastBatch = cachedData.isLastBatch;
          } else {
            primitiveStorage.delete('SWIPEABLE_MEMES_DATA');
            shouldMakeApiCall = true;
          }
        } else {
          shouldMakeApiCall = true;
        }
        if (shouldMakeApiCall) {
          const data = await getSwipeableContent({
            authToken,
            memesInCache,
          });
          list = data.list;
          isLastBatch = data.isLastBatch;
        } else {
          AnalyticsManager.logEvent({
            eventType: EventEnum.API_CALL,
            eventName: 'api not called because data available in cache',
            properties: {
              cachedDataString: cachedDataString || '',
              cachedData: JSON.parse(cachedDataString || '{}'),
            },
          });
        }

        const previousData = queryClient.getQueryData<QueryData>(queryKey);

        // TODO: Handle de-duplication.
        if (previousData) {
          const oldList = previousData.list;
          if (!oldList) {
            throw new Error(
              'Content/meme list inside previously saved data was not found!'
            );
          }

          const set = previousData.previouslySwipedSet ?? new Set<number>();

          const newList = [] as SwipeableItem[];
          for (const item of list) {
            if (!set.has(item.id)) {
              newList.push(item);
              set.add(item.id);
            } else {
              if (
                item.id === 16 ||
                [
                  'exhaustion_prompt_for_purchase',
                  'exhaustion_with_enough_profiles',
                  'exhaustion_without_profiles',
                  'user_per_day_exhaustion',
                ].includes(item.bucket)
              ) {
                newList.push(item);
              }
              console.log('duplicate', item.id);
            }
          }
          const result = {
            list: [...oldList, ...newList],
            isFinalSuggestion: isLastBatch,
            previouslySwipedSet: set,
          };
          if (shouldMakeApiCall) {
            primitiveStorage.set(
              'SWIPEABLE_MEMES_DATA',
              JSON.stringify(result)
            );
            AnalyticsManager.logEvent({
              eventType: EventEnum.API_CALL,
              eventName: 'Set Swipable Content Data To Cache',
              properties: {
                ...result,
              },
            });
          }
          return result;
        } else {
          const finalList = [] as SwipeableItem[];
          const set = new Set<number>();
          for (const item of list) {
            if (!set.has(item.id)) {
              set.add(item.id);
              finalList.push(item);
            } else {
              if (
                item.id === 16 ||
                [
                  'exhaustion_prompt_for_purchase',
                  'exhaustion_with_enough_profiles',
                  'exhaustion_without_profiles',
                  'user_per_day_exhaustion',
                ].includes(item.bucket)
              ) {
                finalList.push(item);
              }
              console.log('duplicate first time', item.id);
            }
          }
          const result = {
            list: finalList,
            isFinalSuggestion: isLastBatch,
            previouslySwipedSet: set,
          };
          if (shouldMakeApiCall) {
            primitiveStorage.set(
              'SWIPEABLE_MEMES_DATA',
              JSON.stringify(result)
            );
            AnalyticsManager.logEvent({
              eventType: EventEnum.API_CALL,
              eventName: 'Set Swipable Content Data To Cache',
              properties: {
                ...result,
              },
            });
          }
          return result;
        }
      } catch (err) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.API_CALL,
          eventName: 'error while making fetch post',
          properties: {
            message: err.message,
          },
        });
      }
    },
    cacheTime: Infinity,
    staleTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error: Error) => {
      if (error.message === 'Unauthorized') {
        clearAuthData();
      }
      Logger.error({
        error: new Error('Failed to fetch swipeable memes'),
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.API_CALL,
        eventName: 'error while making fetch post',
        properties: {
          message: error.message,
        },
      });
    },
    ...options,
  });

  return memeSeedsQuery;
};

export default useSwipeableContent;
export type {
  SwipeableItem as SwipeableContentItem,
  QueryData as SwipeableContentQueryData,
};
