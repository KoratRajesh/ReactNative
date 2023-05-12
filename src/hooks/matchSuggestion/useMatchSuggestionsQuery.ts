import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getAllMatches } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import type { MatchProfile } from '@types';
import { useRef } from 'react';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MatchMap = Map<MatchProfile['userId'], MatchProfile>;
type APIResponse = Awaited<ReturnType<typeof getAllMatches>>;
interface QueryData
  extends Omit<APIResponse, 'pendingMatchList' | 'schmoozedYouMatchList'> {
  pendingMatchMap: MatchMap;
  schmoozedYouMatchMap: MatchMap;
}
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useMatchSuggestionsQuery = <T = QueryData>({
  onError,
  onSuccess,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const queryClient = useQueryClient();
  const appStateRef = useRef<'HAS_OPENED_APP' | 'IS_USING_APP'>(
    'HAS_OPENED_APP'
  );

  const matchSuggestionQuery = useQuery({
    queryKey: QueryKeyGenerator.MatchUsers(),
    queryFn: async ({ queryKey, signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { pendingMatchList, schmoozedYouMatchList, ...data } =
        await getAllMatches({
          authToken,
          abortSignal: signal,
          appState: appStateRef.current,
        });

      primitiveStorage.set(MetaInfoStorageKeys.MatchFetchTimeStamp, Date.now());
      const oldData = queryClient.getQueryData<QueryData>(queryKey);

      const pendingMatchMap: MatchMap = oldData
        ? new Map(oldData.pendingMatchMap)
        : new Map();
      pendingMatchList.forEach((matchData) => {
        if (!pendingMatchMap.has(matchData.userId)) {
          pendingMatchMap.set(matchData.userId, matchData);
        }
      });

      const schmoozedYouMatchMap: MatchMap = oldData
        ? new Map(oldData.schmoozedYouMatchMap)
        : new Map();
      schmoozedYouMatchList.forEach((matchData) => {
        if (!schmoozedYouMatchMap.has(matchData.userId)) {
          schmoozedYouMatchMap.set(matchData.userId, matchData);
        }
      });

      return {
        ...data,
        pendingMatchMap,
        schmoozedYouMatchMap,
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
    onSuccess: (data) => {
      appStateRef.current = 'IS_USING_APP';
      if (onSuccess) {
        onSuccess(data);
      }
    },
    ...options,
  });

  return matchSuggestionQuery;
};

export default useMatchSuggestionsQuery;
export type { QueryData as MatchSuggestionsQueryData };
