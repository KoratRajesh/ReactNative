import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchBookmarks } from '@api';
import { QueryKeyGenerator } from '@utils';

const PAGE_SIZE = 10;
const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type FetchBookmarkAPI = typeof fetchBookmarks;
type BookmarksData = Awaited<ReturnType<FetchBookmarkAPI>>;

const useBookmarkQuery = (
  args: { pageSize: number } = { pageSize: PAGE_SIZE }
) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const getNextPageParam = (lastPage: BookmarksData) => {
    // Check if the last page has any bookmarks
    if (lastPage.bookmarks.length > 0) {
      // Calculate the offset for the next page
      const nextPageOffset = lastPage.bookmarks.length;

      // Return the next page offset as the next page parameter
      return nextPageOffset;
    }

    // Return undefined if there are no more pages
    return undefined;
  };

  const bookmarkQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.BookmardData(),
    queryFn: ({ pageParam = 0 }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return fetchBookmarks({
        authToken,
        limit: args.pageSize,
        offset: pageParam,
      });
    },
    getNextPageParam,
    keepPreviousData: true,
    enabled: isSignedIn,
    staleTime: 3000,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
  });

  return bookmarkQuery;
};

export default useBookmarkQuery;
export type { BookmarksData };
