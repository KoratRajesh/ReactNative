import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getSwipeableMemes } from '@api/v1';
import { Logger, QueryKeyGenerator } from '@utils';

import { MemeSwipeableItem, PromoSwipeableItem } from '@types';

const REQUEST_RETRY_COUNT = Constants.expoConfig.extra.requestRetryCount;

type Data = Map<number, MemeSwipeableItem | PromoSwipeableItem>;
type Options = Omit<
  UseQueryOptions<Data, unknown, Data, string[]>,
  'queryKey' | 'queryFn' | 'cacheTime'
>;

const useSwipeableMemeList = (options?: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const memeSeedsQuery = useQuery({
    queryKey: QueryKeyGenerator.SelfUserMemeSeeds(),
    queryFn: async () => {
      const dataList = await getSwipeableMemes({ authToken });

      const dataMap = new Map<number, MemeSwipeableItem | PromoSwipeableItem>();
      dataList.forEach((item) => {
        dataMap.set(item.id, item);
      });

      return dataMap;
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

export { useSwipeableMemeList };
