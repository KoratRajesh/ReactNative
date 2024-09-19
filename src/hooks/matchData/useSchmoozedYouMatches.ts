import { InfiniteData, useInfiniteQuery } from '@tanstack/react-query';
import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { getSchmoozedYouMatches } from '@api';
import { useQueryClient } from '@providers';
import { useRef } from 'react';

const LIMIT = 20;

type APIResponse = Awaited<ReturnType<typeof getSchmoozedYouMatches>>;
type QueryData = APIResponse;

const useSchmoozedYouMatches = () => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const schmoozedYouMatchIdsRef = useRef(new Set<number>());

  const queryClient = useQueryClient();

  const oldData = queryClient.getQueryData<InfiniteData<QueryData>>(
    QueryKeyGenerator.SchmoozedYouMatches()
  );

  const matchSuggestionQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.SchmoozedYouMatches(),
    queryFn: async ({ pageParam = 1 }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const totalMatchesInCache =
        oldData?.pages.flatMap((page) => page.schmoozedYouMatches).length ?? 0;

      const offset = pageParam == 0 ? LIMIT : totalMatchesInCache;
      const data = await getSchmoozedYouMatches({
        authToken,
        limit: LIMIT,
        offset,
      });

      const oldMatches = oldData?.pages[pageParam - 1]
        ? [...(oldData?.pages[pageParam - 1].schmoozedYouMatches ?? [])]
        : [];

      const updatedSchmoozedYouMatchList = [...(oldMatches ?? [])];

      data.schmoozedYouMatches.forEach((matchData) => {
        if (
          !schmoozedYouMatchIdsRef.current.has(
            matchData.matchSuggestion.otherUserProfile.userId
          )
        ) {
          updatedSchmoozedYouMatchList.push(matchData);
          schmoozedYouMatchIdsRef.current.add(
            matchData.matchSuggestion.otherUserProfile.userId
          );
        }
      });

      return {
        ...data,
        schmoozedYouMatches: updatedSchmoozedYouMatchList,
      };
    },
    getNextPageParam: (lastPage, allPages) => {
      // If there is no data, it means there are no more pages to fetch.
      if (lastPage.schmoozedYouMatches.length === 0) {
        return false;
      }
      const nextPageIndex = allPages.length + 1;
      return nextPageIndex;
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
  });
  return matchSuggestionQuery;
};

export default useSchmoozedYouMatches;
export type { QueryData as SchmoozedYouQueryData };
