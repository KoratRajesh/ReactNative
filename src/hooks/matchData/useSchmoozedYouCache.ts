import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { SyMiniViewProfile } from '@api/v3/matches/types';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '@hooks';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type QueryData = {
  visitCounter: number;
  lastVisitDuration: number;
  currentVisitStartTime: number | null;
  didVisitProfileInLastVisit: boolean;
  didSchmoozeSomeoneInLastVisit: boolean;
  profileVisitSet: Set<{ userId: number; didTakeAction: boolean }>;
  hasUserDismissedReactionNudge: boolean;
  viewedProfileIds: Set<number>;
  recentMatches: SyMiniViewProfile[];
  isGoingToReactToMatch: boolean;
  currentSyGrid: Set<number>;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useSchmoozedYouCache = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const schmoozedYouCacheQuery = useQuery({
    queryKey: QueryKeyGenerator.SchmoozedYouCache(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);

      if (previousData) {
        return previousData;
      } else {
        return {
          visitCounter: 0,
          lastVisitDuration: 0,
          currentVisitStartTime: 0,
          didVisitProfileInLastVisit: false,
          didSchmoozeSomeoneInLastVisit: false,
          viewedProfileIds: new Set<number>(),
          recentMatches: [],
          profileVisitSet: new Set<{
            userId: number;
            didTakeAction: boolean;
          }>(),
          hasUserDismissedReactionNudge: false,
          isGoingToReactToMatch: false,
          currentSyGrid: new Set<number>(),
        };
      }
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch schmoozed you data'),
      });
    },
    ...options,
  });

  return schmoozedYouCacheQuery;
};

export default useSchmoozedYouCache;
export { QueryData as SchmoozedYouCacheData };
