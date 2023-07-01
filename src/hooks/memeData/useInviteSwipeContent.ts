import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getInviteSwipeableContent } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

import { MemeSwipeableItem, PromoSwipeableItem } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SwipeableItem = MemeSwipeableItem | PromoSwipeableItem;

type QueryData = {
  list: SwipeableItem[];
  sessionId: string;
  lastStatus: {
    personality_text: string;
    personality_header: string;
    share_count: string;
    launches_in: number;
    session_id: string;
    vibing_with_count: number;
  };
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useInviteSwipeContent = <T = QueryData>(options?: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const memeSeedsQuery = useQuery({
    queryKey: QueryKeyGenerator.InviteSwipeableMemes(),
    queryFn: async ({ queryKey, signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { list, sessionId, lastStatus } = await getInviteSwipeableContent({
        authToken,
        abortSignal: signal,
      });
      console.log('sessionId', sessionId);
      console.log('last status', lastStatus);

      const previousData = queryClient.getQueryData<QueryData>(queryKey);

      // TODO: Handle de-duplication.
      if (previousData) {
        const oldList = previousData.list;
        if (!oldList) {
          throw new Error(
            'Content/meme list inside previously saved data was not found!'
          );
        }

        return {
          list: [...list],
          sessionId,
          lastStatus,
        };
      } else {
        return {
          list,
          sessionId,
          lastStatus,
        };
      }
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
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

export default useInviteSwipeContent;
export type { QueryData as SwipeableContentQueryData };
