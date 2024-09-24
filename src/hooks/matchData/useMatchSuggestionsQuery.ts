import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getAllMatches } from '@api';
import { useQueryClient } from '@providers';
import { useRef } from 'react';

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
    queryFn: async ({ queryKey }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const { pendingMatchList, schmoozedYouMatchList, ...data } =
        await getAllMatches({
          authToken,

          appState: appStateRef.current,
        });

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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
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
