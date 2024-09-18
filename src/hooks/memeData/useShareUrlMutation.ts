import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { generateUgcShareUrl, getShareUrl } from '@api';

import { useAuth } from '@hooks/auth';

type MemeShareApi = typeof getShareUrl;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends ApiParams {
  postId: ApiParams['postId'];
  platformId: ApiParams['platformId'];
  inviteUrl: ApiParams['inviteUrl'];
  flow: 'ugc' | 'post';
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useShareUrlMutation = ({ onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ postId, platformId, inviteUrl, flow }) => {
      const payload = {
        authToken,
        inviteUrl,
        postId,
        platformId,
      };
      if (flow === 'ugc') {
        return generateUgcShareUrl(payload);
      } else {
        return getShareUrl(payload);
      }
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

export default useShareUrlMutation;
