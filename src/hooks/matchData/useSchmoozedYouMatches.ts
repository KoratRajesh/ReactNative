import { useRef } from 'react';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getSchmoozedYouMatches } from '@api';
import { QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof getSchmoozedYouMatches>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useSchmoozedYouMatches = <T = QueryData>({
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const schmoozedYouMatchIdsRef = useRef(new Set<number>());

  const queryClient = useQueryClient();

  const matchSuggestionQuery = useQuery({
    queryKey: QueryKeyGenerator.SchmoozedYouMatches(),
    queryFn: async ({ queryKey, signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await getSchmoozedYouMatches({
        authToken,
        abortSignal: signal,
      });

      const oldData = queryClient.getQueryData<QueryData>(queryKey);

      const updatedSchmoozedYouMatchList = [
        ...(oldData?.schmoozedYouMatches ?? []),
      ];
      data.schmoozedYouMatches.forEach((matchData) => {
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
        schmoozedYouMatchList: updatedSchmoozedYouMatchList,
      };
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    ...options,
  });

  return matchSuggestionQuery;
};

export default useSchmoozedYouMatches;
export type { QueryData as MatchSuggestionsQueryData };
