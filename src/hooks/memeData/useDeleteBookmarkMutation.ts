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
const useBookmarkMemeMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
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
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, { bookmarkId }, context) => {
      console.log('success');
      queryClient.setQueryData<{
        pages: { bookmarks: Bookmark[] }[];
        pageParams: unknown[];
      }>(QueryKeyGenerator.BookmarkData(), (oldData) => {
        if (!oldData) {
          return oldData;
        }
        const newData = oldData.pages
          .flatMap((page) => page.bookmarks)
          .filter((bookmark) => bookmark.bookmarkId !== bookmarkId);
        return {
          pages: [{ bookmarks: newData }],
          pageParams: oldData.pageParams,
        };
      });
      console.log('success2');
      if (onSuccess) {
        onSuccess(data, { bookmarkId }, context);
      }
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useBookmarkMemeMutation;
