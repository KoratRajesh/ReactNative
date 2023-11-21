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

  const bookamrkQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.BookmarkData(),
    queryFn: async ({ pageParam = 1, signal }) => {
      const offset = Math.max(0, (pageParam - 1) * LIMIT); // Always start from the first page,
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const { bookmarks } = await fetchBookmarks({
        authToken,
        limit: LIMIT,
        offset,
        abortSignal: signal,
      });
      return { bookmarks };
    },
    getNextPageParam: (lastPage, allPages) => {
      // If there is no data, it means there are no more pages to fetch.c
      if (lastPage.bookmarks.length === 0) return false;
      const nextPageIndex = allPages.length + 1;
      return nextPageIndex;
    },
    keepPreviousData: true,
    enabled: isSignedIn,
    // staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: 'always',
    retry: REQUEST_RETRY_COUNT,
  });

  return bookamrkQuery;
};

export default useBookmarkQuery;
export type { BookmarksData };
