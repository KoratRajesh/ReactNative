import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { useSignInStatus } from '../auth';

import { createAIBotV2Chatroom } from '@api';
import { CreateAIBotV2ChatroomPayload } from '@api/v1/ai-bot/types';
import { StorageKeys, primitiveStorage } from '@storage';
import { Logger, retryCondition, retryDelayCondition } from '@utils';
type SendFeedbackAPI = typeof createAIBotV2Chatroom;

type ApiReturnType = ReturnType<SendFeedbackAPI>;

type ApiParams = Omit<Parameters<SendFeedbackAPI>[0], 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>['chatroomId'], unknown, ApiParams>,
  'mutationFn'
>;
const useCreateaiBotV2ChatroomMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const { isSignedIn } = useSignInStatus();
  const mutation = useMutation({
    mutationFn: async (payload: CreateAIBotV2ChatroomPayload) => {
      if (!isSignedIn) {
        throw Error('not auth');
      }
      const cachedChatroomId = primitiveStorage.getString(
        StorageKeys.AI_BOT_CHAT_ROOMS_KEY + payload.persona_id.toString()
      );
      if (cachedChatroomId) {
        return cachedChatroomId;
      }
      const result = await createAIBotV2Chatroom(payload);
      primitiveStorage.set(
        StorageKeys.AI_BOT_CHAT_ROOMS_KEY + payload.persona_id.toString(),
        result.chatroomId
      );
      return result.chatroomId;
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      return data;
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
export default useCreateaiBotV2ChatroomMutation;
