import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';
import { Logger, QueryKeyGenerator } from '@utils';

import { useSignInStatus } from '../auth';
import { MatchReaction } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  schmoozedYouMatches: Set<{
    matchId: number;
    reaction: MatchReaction;
  }>;
  pendingMatches: Set<{
    matchId: number;
    reaction: MatchReaction;
  }>;
  pendingMatchScmYouRec: Set<{
    matchId: number;
    reaction: MatchReaction;
  }>;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useReactedMatchesCache = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const reactedMatchesCacheQuery = useQuery({
    queryKey: QueryKeyGenerator.ReactedMatchesCache(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);

      if (previousData) {
        return previousData;
      } else {
        return {
          pendingMatches: new Set(),
          schmoozedYouMatches: new Set(),
          pendingMatchScmYouRec: new Set(),
        };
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

  return reactedMatchesCacheQuery;
};

export default useReactedMatchesCache;
export { QueryData as ReactedMatchesCacheQueryData };
