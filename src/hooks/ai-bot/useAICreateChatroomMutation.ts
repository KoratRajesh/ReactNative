import { Logger, QueryKeyGenerator } from '@utils';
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
      console.log('successfully created', queryData);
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
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useAICreateChatroomMutation;
