import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchMyMemes } from '@api';
import { QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const LIMIT = 10;
type FetchMemesAPI = typeof fetchMyMemes;
type MemesData = Awaited<ReturnType<FetchMemesAPI>>;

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
      const { memes } = await fetchMyMemes({
        authToken,
        limit: LIMIT,
        offset, // Always start from the first page,
      });
      return { memes };
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.memes.length === 0) {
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
    retry: REQUEST_RETRY_COUNT,
  });

  return listQuery;
};

export default useCrushListQuery;
export type { MemesData };
