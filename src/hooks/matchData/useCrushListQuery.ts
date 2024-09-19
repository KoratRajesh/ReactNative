import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { getInvitedCrushes } from '@api';
import { useInfiniteQuery } from '@tanstack/react-query';

const LIMIT = 10;
type FetchInvitedCrushedAPI = typeof getInvitedCrushes;
type CrushesData = Awaited<ReturnType<FetchInvitedCrushedAPI>>;

type CrushData = CrushesData['candidateDetails'][number];

const useCrushListQuery = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const listQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.CrushList(),
    queryFn: async ({ pageParam = 1 }) => {
      const offset = Math.max(0, (pageParam - 1) * LIMIT);
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await getInvitedCrushes({
        authToken,
        limit: LIMIT,
        offset, // Always start from the first page,
      });
      return data;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.candidateDetails.length === 0) {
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

  return listQuery;
};

export default useCrushListQuery;
export type { CrushesData, CrushData };
