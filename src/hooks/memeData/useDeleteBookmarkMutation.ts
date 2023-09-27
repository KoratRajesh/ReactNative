import { deleteBookMarkInteraction } from '@api';
import { useAuth } from '@hooks/auth';
import { Bookmark } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileBookmarks/types';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';

type MemeBookmarkApi = typeof deleteBookMarkInteraction;
type ApiParams = Parameters<MemeBookmarkApi>[0];
type ApiReturnType = ReturnType<MemeBookmarkApi>;

type InfiniteQueryData = {
  pages: { bookmarks: Bookmark[] }[];
  pageParams: unknown[];
};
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
  const updateMemesData = (memeId: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.BookmarkData()
    ) as InfiniteQueryData;
    const newData = { ...oldData };
    queryClient.setQueryData(QueryKeyGenerator.BookmarkData(), () => ({
      ...newData,
      pages: oldData.pages.map((page) => {
        return {
          ...page,
          totalCount: page.bookmarks.filter(
            (meme) => meme.bookmarkId !== memeId
          ).length,
          memes: page.bookmarks.filter((meme) => meme.bookmarkId !== memeId),
        };
      }),
    }));
  };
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
      updateMemesData(bookmarkId);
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
