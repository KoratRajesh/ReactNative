import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { fetchBookmarks } from '@api';
import { useInfiniteQuery } from '@tanstack/react-query';

const LIMIT = 10;
type FetchBookmarkAPI = typeof fetchBookmarks;
type BookmarksData = Awaited<ReturnType<FetchBookmarkAPI>>;

const useBookmarkQuery = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const bookamrkQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.BookmarkData(),
    queryFn: async ({ pageParam = 1 }) => {
      const offset = Math.max(0, (pageParam - 1) * LIMIT); // Always start from the first page,
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const { bookmarks } = await fetchBookmarks({
        authToken,
        limit: LIMIT,
        offset,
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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
  });

  return bookamrkQuery;
};

export default useBookmarkQuery;
export type { BookmarksData };
