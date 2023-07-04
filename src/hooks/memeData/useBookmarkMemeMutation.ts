import { saveBookMarkInteraction } from '@api';
import { useAuth } from '@hooks/auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

type MemeBookmarkApi = typeof saveBookMarkInteraction;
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
    mutationFn: async ({ postId }) => {
      return saveBookMarkInteraction({
        authToken,
        postId,
      });
    },
    onSuccess() {
      console.log('bookmark success');
    },
    onError(error, variables, context) {
      console.log('bookmark fail');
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
