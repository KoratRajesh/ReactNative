import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { Bookmark } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileBookmarks/types';
import { deleteBookMarkInteraction } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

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
    );
    if (!oldData) return;
    const newData = { ...oldData };
    queryClient.setQueryData(QueryKeyGenerator.BookmarkData(), () => ({
      ...newData,
      pages: oldData.pages.map((page) => {
        return {
          ...page,
          bookmarks: page.bookmarks.filter(
            (item) => item.bookmarkId !== memeId
          ),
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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return mutation;
};

export default useBookmarkMemeMutation;
