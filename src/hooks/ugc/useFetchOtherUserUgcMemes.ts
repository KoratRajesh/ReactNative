import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { fetchOtherUserUgcMemes } from '@api';
// fetchOtherUserUgcMemes
import { useInfiniteQuery } from '@tanstack/react-query';

const LIMIT = 10;
type FetchMemesAPI = typeof fetchOtherUserUgcMemes;
type MemesData = Awaited<ReturnType<FetchMemesAPI>>;

const useFetchMemesQuery = ({ otherUserId }: { otherUserId: number }) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const memesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.MatchMemes(otherUserId),
    queryFn: async ({ pageParam = 1 }) => {
      const offset = Math.max(0, (pageParam - 1) * LIMIT);
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await fetchOtherUserUgcMemes({
        authToken,
        limit: LIMIT,
        offset,
        otherUserId,
      });
      return data;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.profileUgcMemes.items.length === 0) {
        return false;
      }
      const nextPageIndex = allPages.length + 1;
      return nextPageIndex;
    },
    keepPreviousData: true,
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

  return memesQuery;
};

export default useFetchMemesQuery;
export type { MemesData };
