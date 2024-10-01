import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { sendReactionForCommunityMessage } from '@api';
import { useAuth } from '../auth';

type SendReaction = typeof sendReactionForCommunityMessage;
type ApiParams = Parameters<SendReaction>[0];
type ApiReturnType = ReturnType<SendReaction>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useSendCommunityReactionMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatroomId, messageId, reaction, reactionId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await sendReactionForCommunityMessage({
        authToken,
        chatroomId,
        messageId,
        reaction,
        reactionId,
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

export default useSendCommunityReactionMutation;
