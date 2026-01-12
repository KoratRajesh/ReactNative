import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { Logger, retryCondition, retryDelayCondition } from '@utils';

import { shareMemeToCommunity } from '@api';
import { useUserDetailsQuery } from '@hooks/userDetails';
import { useAuth } from '../auth';

type ShareMemeToCommunity = typeof shareMemeToCommunity;
type ApiParams = Parameters<ShareMemeToCommunity>[0];
type ApiReturnType = ReturnType<ShareMemeToCommunity>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken' | 'senderMeta'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useShareMemeToCommunityMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { data: senderMeta } = useUserDetailsQuery({
    select: (data) => ({
      handleName: data.communityHandleName ?? '',
      profilePhotoUrl: data.userMedia[0]?.photoUrl ?? '',
    }),
  });
  const chatMessageMutation = useMutation({
    mutationFn: async ({ communities, postId }) => {
      if (!authToken || !senderMeta) {
        throw new Error('User not authenticated!');
      }

      return await shareMemeToCommunity({
        communities,
        postId,
        authToken,
        senderMeta,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      if (onMutate) {
        onMutate(variables);
      }

      return true;
    },
    onError: (error, data, deletedMessages) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, data, deletedMessages);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useShareMemeToCommunityMutation;
