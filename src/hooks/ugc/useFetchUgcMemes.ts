import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchMyMemes } from '@api';
import { QueryKeyGenerator } from '@utils';

type ApiResponse = Awaited<ReturnType<typeof fetchMyMemes>>;

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const LIMIT = 10;
const useFetchUgcMemes = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const ugcQuery = useInfiniteQuery<ApiResponse, Error, ApiResponse>({
    queryKey: QueryKeyGenerator.MyUgcMemesData(),
    queryFn: async ({ pageParam = 1, signal }) => {
      console.log('pageParam', pageParam);
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const { memes } = await fetchMyMemes({
        authToken,
        limit: LIMIT,
        offset: (pageParam - 1) * LIMIT, // Always start from the first page,
        abortSignal: signal,
      });
      return { memes };
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.memes.length === 0) {
        return false;
      }
      const nextPageIndex = allPages.length + 1;
      console.log({ nextPageIndex });
      return nextPageIndex;
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: REQUEST_RETRY_COUNT,
  });

  return ugcQuery;
};

export default useFetchUgcMemes;
