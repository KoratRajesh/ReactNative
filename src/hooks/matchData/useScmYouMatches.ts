import { useRef } from 'react';
import { InfiniteData, useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';
import { useQueryClient } from '@providers';

import { getSchmoozedYouMatches } from '@api';
import { QueryKeyGenerator } from '@utils';
import { MatchProfile } from '@api/v3/matches/types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const LIMIT = 20;

// type APIResponse = Awaited<ReturnType<typeof getSchmoozedYouMatches>>;

type QueryData = {
  totalCount: number;
  likes: {
    matchSuggestion: MatchProfile;
    score: number;
  }[];
  compliments: {
    matchSuggestion: MatchProfile;
    score: number;
  }[];
};

const useSchmoozedYouMatches = () => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const likeIdsRef = useRef(new Set<number>());
  const complimentIdsRef = useRef(new Set<number>());
  // const schmoozedYouMatchIdsRef = useRef(new Set<number>());

  const queryClient = useQueryClient();

  const oldData = queryClient.getQueryData<InfiniteData<QueryData>>(
    QueryKeyGenerator.ScmYouMatches()
  );

  const matchSuggestionQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.ScmYouMatches(),
    queryFn: async ({ pageParam = 1 }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const totalLikesInCache =
        oldData?.pages.flatMap((page) => page.likes).length ?? 0;
      const totalComplimentsInCache =
        oldData?.pages.flatMap((page) => page.compliments).length ?? 0;
      // const totalMatchesInCache =
      //   oldData?.pages.flatMap((page) => page.schmoozedYouMatches).length ?? 0;

      const offset =
        pageParam == 0 ? LIMIT : totalComplimentsInCache + totalLikesInCache;
      const data = await getSchmoozedYouMatches({
        authToken,
        limit: LIMIT,
        offset,
      });

      const oldLikes = oldData?.pages[pageParam - 1]
        ? [...(oldData?.pages[pageParam - 1].likes ?? [])]
        : [];

      const oldCompliments = oldData?.pages[pageParam - 1]
        ? [...(oldData?.pages[pageParam - 1].compliments ?? [])]
        : [];

      // const oldMatches = oldData?.pages[pageParam - 1]
      //   ? [...(oldData?.pages[pageParam - 1].schmoozedYouMatches ?? [])]
      //   : [];

      const updatedSchmoozedYouLikes = [...(oldLikes ?? [])];
      const updatedSchmoozedYouCompliments = [...(oldCompliments ?? [])];
      // const updatedSchmoozedYouMatchList = [...(oldMatches ?? [])];

      data.schmoozedYouMatches.forEach((matchData) => {
        const hasComplimented =
          matchData.matchSuggestion.matchUserActions.compliments.length > 0;
        if (hasComplimented) {
          if (
            !complimentIdsRef.current.has(
              matchData.matchSuggestion.otherUserProfile.userId
            )
          ) {
            updatedSchmoozedYouCompliments.push(matchData);
            complimentIdsRef.current.add(
              matchData.matchSuggestion.otherUserProfile.userId
            );
          }
        } else {
          if (
            !likeIdsRef.current.has(
              matchData.matchSuggestion.otherUserProfile.userId
            )
          ) {
            updatedSchmoozedYouLikes.push(matchData);
            likeIdsRef.current.add(
              matchData.matchSuggestion.otherUserProfile.userId
            );
          }
        }
      });

      return {
        totalCount: data.totalCount,
        likes: updatedSchmoozedYouLikes,
        compliments: updatedSchmoozedYouCompliments,
      };
    },
    getNextPageParam: (lastPage, allPages) => {
      // If there is no data, it means there are no more pages to fetch.
      if (lastPage.likes.length === 0 || lastPage.compliments.length === 0) {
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
    retry: REQUEST_RETRY_COUNT,
  });
  return matchSuggestionQuery;
};

export default useSchmoozedYouMatches;
export type { QueryData as SchmoozedYouQueryData };
