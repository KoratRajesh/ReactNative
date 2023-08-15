import { getShareUrl } from '@api';
import { useAuth } from '@hooks/auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

type MemeShareApi = typeof getShareUrl;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends ApiParams {
  postId: ApiParams['postId'];
  platformId: ApiParams['platformId'];
  inviteUrl: ApiParams['inviteUrl'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInviteSwipeContentMutation = ({
  onError,

  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ postId, platformId, inviteUrl, abortSignal }) => {
      return getShareUrl({
        authToken,
        postId,
        platformId,
        inviteUrl,
        abortSignal,
      });
    },
    onSuccess: (data) => {
      return data.shareUrl;
    },
    onError(error, variables, context) {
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

export default useInviteSwipeContentMutation;
