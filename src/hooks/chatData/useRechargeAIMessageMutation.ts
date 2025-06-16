import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { rechargeMessageLimit } from '@api';
import { useAuth } from '../auth';

type RechargeMessageLimit = typeof rechargeMessageLimit;
type ApiParams = Parameters<RechargeMessageLimit>[0];
type ApiReturnType = ReturnType<RechargeMessageLimit>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    MutationArgs,
    ApiReturnType
  >,
  'mutationFn'
>;

const useGenerateAIFlirtMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatroomId, botType }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await rechargeMessageLimit({
        botType,
        chatroomId,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      if (onMutate) onMutate(variables);
    },
    onError: async (error, { chatroomId, botType }) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, { chatroomId, botType }, undefined);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useGenerateAIFlirtMutation;
