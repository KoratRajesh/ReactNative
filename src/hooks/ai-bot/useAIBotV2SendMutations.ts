import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { Logger, retryCondition, retryDelayCondition } from '@utils';

import { sendAIBotV2Message } from '@api';
import { AIBotV2MessageRaw } from '@api/v1/ai-bot/types';
import { useAuth } from '@hooks/auth';

type CreateAIBotAPI = typeof sendAIBotV2Message;

type ApiReturnType = ReturnType<CreateAIBotAPI>;

interface MutationArgs {}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useAICreateChatroomMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const token = useAuth((auth) => auth.token);
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ message }: { message: AIBotV2MessageRaw }) => {
      return await sendAIBotV2Message(message);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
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
export default useAICreateChatroomMutation;
