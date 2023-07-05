import { deleteBookMarkInteraction } from '@api';
import { useAuth } from '@hooks/auth';
import { Bookmark } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileBookmarks/types';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';

type MemeBookmarkApi = typeof deleteBookMarkInteraction;
type ApiParams = Parameters<MemeBookmarkApi>[0];
type ApiReturnType = ReturnType<MemeBookmarkApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useBookmarkMemeMutation = ({ onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ bookmarkId, abortSignal }) => {
      return deleteBookMarkInteraction({
        authToken,
        abortSignal,
        bookmarkId,
      });
    },
    /**
     * onMutate: ({ bookmarkId }) => {
      // Get the current bookmarks data from the query cache
      const previousData = queryClient.getQueryData<BookmarksData>(QueryKeyGenerator.BookmarkData());

      // Filter out the deleted bookmark from the bookmarks list
      const newData = previousData?.pages.flatMap((page) =>
        page.bookmarks.filter((bookmark) => bookmark.bookmarkId !== bookmarkId)
      );

      // Update the bookmarks list in the query cache
      queryClient.setQueryData(BookmarksData, newData);

      // Return the previous data to be used for potential rollback
      return { previousData };
    },
    // ...
  });
     * @param error 
     * @param variables 
     * @param context 
     */
    onError(error, variables, context) {
      console.log('bookmark delete fail');
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (_, { bookmarkId }) => {
      queryClient.setQueryData<{ bookmarks: Bookmark[] }>(
        QueryKeyGenerator.BookmarkData(),
        (prev) => {
          return {
            bookmarks: prev
              ? prev.bookmarks.filter(
                  (bookmark) => bookmark.bookmarkId !== bookmarkId
                )
              : ([] as Bookmark[]),
          };
        }
      );
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useBookmarkMemeMutation;
