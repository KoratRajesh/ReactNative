import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { sendAIBotV2Message } from '@api';
import { AIBotV2Message, AIBotV2MessageRaw } from '@api/v1/ai-bot/types';
import { useAuth } from '@hooks/auth';

type CreateAIBotAPI = typeof sendAIBotV2Message;

type ApiReturnType = ReturnType<CreateAIBotAPI>;

interface MutationArgs {
  message: AIBotV2MessageRaw;
}

interface MutationContext {
  previousMessages?: InfiniteData<AIBotV2Message[]>;
  queryKey: readonly unknown[];
}

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    MutationArgs,
    MutationContext
  >,
  'mutationFn' | 'onMutate'
>;

const toCamelCase = <T>(obj: unknown): T => {
  if (Array.isArray(obj)) {
    return obj.map((v) => toCamelCase(v)) as T;
  } else if (obj !== null && typeof obj === 'object') {
    return Object.entries(obj).reduce((result, [key, value]) => {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) =>
        letter.toUpperCase()
      );
      result[camelKey] = toCamelCase(value);
      return result;
    }, {} as Record<string, unknown>) as T;
  }
  return obj as T;
};

const useAICreateChatroomMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const token = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ message }: MutationArgs) => {
      return await sendAIBotV2Message(message);
    },
    onMutate: async ({ message }) => {
      const queryKey = QueryKeyGenerator.AIBotV2ChatMessages(
        message.chatroom_id
      );

      const previousMessages =
        queryClient.getQueryData<InfiniteData<AIBotV2Message[]>>(queryKey);

      if (previousMessages) {
        const optimisticMessage = toCamelCase<AIBotV2Message>(message);
        const updatedPages = [...previousMessages.pages];

        let messageExists = false;
        for (let i = 0; i < updatedPages.length; i++) {
          const pageMessages = updatedPages[i];
          const messageIndex = pageMessages.findIndex(
            (msg) => msg.messageId === optimisticMessage.messageId
          );

          if (messageIndex !== -1) {
            updatedPages[i] = [
              ...pageMessages.slice(0, messageIndex),
              optimisticMessage,
              ...pageMessages.slice(messageIndex + 1),
            ];
            messageExists = true;
            break;
          }
        }

        if (!messageExists) {
          updatedPages[0] = [optimisticMessage, ...(updatedPages[0] || [])];
        }

        queryClient.setQueryData(queryKey, {
          ...previousMessages,
          pages: updatedPages,
        });
      }

      return { previousMessages, queryKey };
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
    },
    onError(error, variables, context) {
      if (context?.previousMessages && context?.queryKey) {
        queryClient.setQueryData(context.queryKey, context.previousMessages);
      }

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
