import { deleteBookMarkInteraction } from '@api';
import { useAuth } from '@hooks/auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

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
    onSuccess() {
      console.log('bookmark delete success');
    },
    onError(error, variables, context) {
      console.log('bookmark delete fail');
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useBookmarkMemeMutation;
