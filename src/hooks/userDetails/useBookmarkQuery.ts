import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchBookmarks } from '@api';
import { QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';
import { Bookmark } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileBookmarks/types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type FetchBookmarkAPI = typeof fetchBookmarks;
type BookmarksData = Awaited<ReturnType<FetchBookmarkAPI>>;

type QueryData = {
  success: boolean;
  bookmarks: Bookmark[];
};

const useBookmarkQuery = (args: { offset: number }) => {
  const queryClient = useQueryClient();
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const bookmarkQuery = useQuery({
    queryKey: QueryKeyGenerator.BookmarkData(),
    queryFn: async ({ queryKey }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const { bookmarks } = await fetchBookmarks({
        authToken,
        limit: 10,
        offset: args.offset * 10, // Always start from the first page
      });

      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      if (args.offset == 0) {
        return bookmarks;
      }
      // TODO: Handle de-duplication.
      if (previousData) {
        const oldList = previousData.bookmarks;
        if (!oldList) {
          throw new Error(
            'Content/meme list inside previously saved data was not found!'
          );
        }

        return [...oldList, ...bookmarks];
      } else {
        return bookmarks;
      }
    },
    keepPreviousData: true,
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
  });

  return bookmarkQuery;
};

export default useBookmarkQuery;
export type { BookmarksData };
