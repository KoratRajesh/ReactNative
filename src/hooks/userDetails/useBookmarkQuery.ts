import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchBookmarks } from '@api';
import { QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const LIMIT = 10;
type FetchBookmarkAPI = typeof fetchBookmarks;
type BookmarksData = Awaited<ReturnType<FetchBookmarkAPI>>;

const useBookmarkQuery = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const {
    data,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: QueryKeyGenerator.BookmarkData(),
    queryFn: async ({ pageParam = 1, signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const { bookmarks } = await fetchBookmarks({
        authToken,
        limit: LIMIT,
        offset: (pageParam - 1) * LIMIT, // Always start from the first page,
        abortSignal: signal,
      });
      return { bookmarks };
    },
    getNextPageParam: (lastPage, allPages) => {
      // If there is no data, it means there are no more pages to fetch.
      if (lastPage.bookmarks.length === 0) return false;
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

  const bookmarks = data ? data.pages.flatMap((page) => page.bookmarks) : [];

  return {
    bookmarks, // Array of bookmarks
    fetchNextPage, // Function to fetch the next page of data
    hasNextPage, // Boolean indicating if there are more pages to fetch
    isFetchingNextPage, // Boolean indicating if the next page is currently being fetched
    isFetching, // Boolean indicating if the query is currently fetching
    refetch, // Function to refetch the data
  };
};

export default useBookmarkQuery;
export type { BookmarksData };
