import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { createAIBotChatroom } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

type CreateAIBotAPI = typeof createAIBotChatroom;

type ApiReturnType = ReturnType<CreateAIBotAPI>;

interface MutationArgs {}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useAICreateChatroomMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  const client = useQueryClient();
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async () => {
      return await createAIBotChatroom({
        authToken: token,
      });
    },
    onSuccess: (data) => {
      const queryData = {
        ...data.data,
      };
      client.setQueryData(QueryKeyGenerator.AIBotData(), () => {
        return queryData;
      });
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
