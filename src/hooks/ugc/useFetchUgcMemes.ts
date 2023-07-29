import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchMyMemes } from '@api';
import { QueryKeyGenerator } from '@utils';
import { UgcMeme } from '@types';

type ApiResponse = Awaited<ReturnType<typeof fetchMyMemes>>;

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const LIMIT = 10;
const useFetchUgcMemes = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isFetching,
  } = useInfiniteQuery<ApiResponse, Error, ApiResponse>({
    queryKey: QueryKeyGenerator.MyUgcMemesData(),
    queryFn: async ({ pageParam = 1, signal }) => {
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
      // If there is no data, it means there are no more pages to fetch.
      if (lastPage.memes.length === 0) return false;
      const nextPageIndex = allPages.length + 1;
      return nextPageIndex;
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: Infinity,
    cacheTime: Infinity,
    retry: REQUEST_RETRY_COUNT,
  });

  const ugcMemes: UgcMeme[] = data
    ? data.pages.flatMap((page) => page.memes)
    : [];

  return {
    ugcMemes, // Array of UGC memes
    fetchNextPage, // Function to fetch the next page of data
    hasNextPage, // Boolean indicating if there are more pages to fetch
    isFetchingNextPage, // Boolean indicating if the next page is currently being fetched
    isFetching, // Boolean indicating if the query is currently fetching
    refetch, // Function to refetch the data
  };
};

export default useFetchUgcMemes;
