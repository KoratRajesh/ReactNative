import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  personalityText: string;
  personalityHeader: string;
  shareCount: string;
  launchesIn: number;
  vibingWithCount: number;
  sessionId: string;
  isWhitelistedRegion: boolean;
  inviteForLaunch?: {
    state?: string;
    copies: {
      SELF: {
        header: string;
        body: string;
        rsvpText: string;
        waMeLink: string;
      };
      FRIENDS: {
        header: string;
        body: string;
        rsvpText: string;
      };
    };
  };
  openCityMeta?: {
    state?: string;
    copies: {
      SELF: {
        header: string;
        body: string;
        rsvpText: string;
      };
      FRIENDS: {
        header: string;
        body: string;
        rsvpText: string;
      };
    };
  };
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useInviteResultQuery = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const memeSeedsQuery = useQuery({
    queryKey: QueryKeyGenerator.InviteSwipeResult(),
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
    onError: (error) => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes', { cause: error }),
      });
    },
    ...options,
  });

  return memeSeedsQuery;
};

export default useInviteResultQuery;
export type { QueryData as SwipeableContentQueryData };
