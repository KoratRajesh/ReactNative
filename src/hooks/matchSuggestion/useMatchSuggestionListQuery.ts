import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getAllMatches } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import type { MatchProfile } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MatchMap = Map<MatchProfile['userId'], MatchProfile>;
type QueryData = Omit<
  Awaited<ReturnType<typeof getAllMatches>>,
  'matchList'
> & { matchMap: MatchMap };
type Options = Omit<
  UseQueryOptions<QueryData, unknown, QueryData, string[]>,
  'queryKey' | 'queryFn' | 'cacheTime'
>;

const useMatchSuggestionListQuery = ({ onError, ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const matchSuggestionQuery = useQuery({
    queryKey: QueryKeyGenerator.MatchUsers(),
    queryFn: async ({ queryKey, signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const { dummyProfileList, matchList, recoStatus } = await getAllMatches({
        authToken,
        abortSignal: signal,
      });

      primitiveStorage.set(MetaInfoStorageKeys.MatchFetchTimeStamp, Date.now());

      const oldData = queryClient.getQueryData<QueryData>(queryKey);
      const matchMap: MatchMap = oldData
        ? new Map(oldData.matchMap)
        : new Map();

      matchList.forEach((matchData) => {
        if (!matchMap.has(matchData.userId)) {
          matchMap.set(matchData.userId, matchData);
        }
      });
      console.log(matchList, recoStatus, dummyProfileList);
      return {
        dummyProfileList,
        matchMap,
        recoStatus,
      };
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    staleTime: Infinity,
    ...options,
  });

  return matchSuggestionQuery;
};

export default useMatchSuggestionListQuery;
export type { QueryData as MatchSuggestionListQueryData };
