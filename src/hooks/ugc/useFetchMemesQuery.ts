import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { fetchUgcMemes } from '@api';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useFetchInitData } from '@hooks/misc';

const LIMIT = 10;
type FetchMemesAPI = typeof fetchUgcMemes;
type MemesData = Awaited<ReturnType<FetchMemesAPI>>;

const useFetchMemesQuery = ({
  publishSection,
  enabled = true,
}: {
  publishSection: number;
  enabled?: boolean;
}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const { data: ugcTncAccepted = false } = useFetchInitData({
    select: (data) => data.userAppConfig.ugcTncAccepted,
  });

  const memesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.MyMemes(publishSection),
    queryFn: async ({ pageParam = 1 }) => {
      const offset = Math.max(0, (pageParam - 1) * LIMIT);
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await fetchUgcMemes({
        authToken,
        limit: LIMIT,
        offset,
        publishSection,
      });
      if (publishSection === 1) {
        return data.profileUgcMemes;
      } else {
        return data.memeverseUgcMemes;
      }
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.items.length === 0) {
        return false;
      }
      const nextPageIndex = allPages.length + 1;
      return nextPageIndex;
    },
    keepPreviousData: true,
    enabled: isSignedIn && ugcTncAccepted && enabled,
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
