import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { sendWeMetState } from '@api';
import { useAuth } from '../auth';

type SendWeMetState = typeof sendWeMetState;
type ApiParams = Parameters<SendWeMetState>[0];
type ApiReturnType = ReturnType<SendWeMetState>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useWeMetMutation = ({ onError, onMutate, ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatroomId, action, wouldLikeToSeeAgain, source }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await sendWeMetState({
        chatroomId,
        authToken,
        action,
        wouldLikeToSeeAgain,
        source,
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

export default useWeMetMutation;
