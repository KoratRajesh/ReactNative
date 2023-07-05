import { useRef } from 'react';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getAllMatches } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof getAllMatches>>;
type QueryData = APIResponse;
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

  const pendingMatchIdsRef = useRef(new Set<number>());
  const schmoozedYouMatchIdsRef = useRef(new Set<number>());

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
      console.log('authToken', authToken);
      const { pendingMatchList, schmoozedYouMatchList, ...data } =
        await getAllMatches({
          authToken,
          abortSignal: signal,
          appState: appStateRef.current,
        });

      console.log('schmoozedYouMatchList', schmoozedYouMatchList);

      primitiveStorage.set(MetaInfoStorageKeys.MatchFetchTimeStamp, Date.now());
      const oldData = queryClient.getQueryData<QueryData>(queryKey);

      const updatedPendingMatchList = [...(oldData?.pendingMatchList ?? [])];
      pendingMatchList.forEach((matchData) => {
        if (
          !pendingMatchIdsRef.current.has(matchData.otherUserProfile.userId)
        ) {
          updatedPendingMatchList.push(matchData);
          pendingMatchIdsRef.current.add(matchData.otherUserProfile.userId);
        }
      });

      const updatedSchmoozedYouMatchList = [
        ...(oldData?.schmoozedYouMatchList ?? []),
      ];
      schmoozedYouMatchList.forEach((matchData) => {
        if (
          !schmoozedYouMatchIdsRef.current.has(
            matchData.otherUserProfile.userId
          )
        ) {
          updatedSchmoozedYouMatchList.push(matchData);
          schmoozedYouMatchIdsRef.current.add(
            matchData.otherUserProfile.userId
          );
        }
      });

      return {
        ...data,
        pendingMatchList: updatedPendingMatchList,
        schmoozedYouMatchList: updatedSchmoozedYouMatchList,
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
      console.log('error', error);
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
