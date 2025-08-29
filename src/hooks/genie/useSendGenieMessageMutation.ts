import { retryMessage, sendGenieMessage } from '@api';
import {  GenieMessageModelRaw } from '@api/v1/chat/send/types';
import { useAuth } from '@hooks';
import {
  addNewMessageToPages,
  updateMessageInPages,
} from '@hooks/chatData/utils';
import { transformGenieMessage } from '@hooks/chatData/utils/transformRawMessage';
import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { Message } from '@types';
import { QueryKeyGenerator } from '@utils';
import {
  retryCondition,
  retryDelayCondition,
} from '@utils/networkErrorMapping';

type MutationArgs = {
  chatRoomId: string;
  message: GenieMessageModelRaw;
  botType: BotType;
  isRetry: boolean;
  parentMessageId: string;
  messageId: string;
  otherUserId: number;
};

type BotType =
  | 'EXPLAIN_MESSAGE'
  | 'CONVERSATION_STARTER'
  | 'PERSONALISED_MESSAGE'
  | 'REPLY_MESSAGE';

type SendMessageApi = typeof sendGenieMessage;
type MutationContext = {
  previousData: InfiniteData<Message[]> | undefined;
  messageObj: Message;
  query: readonly unknown[];
};
type ApiReturnType = ReturnType<SendMessageApi>;
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

export default function useSendGenieMessageMutation({
  onError,
  onMutate,
  onSuccess,
  ...options
}: Options = {}) {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const chatMessageMutation = useMutation({
    mutationFn: async ({
      message,
      isRetry,
    }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (isRetry) {
        return await retryMessage({...message,retry_message_id:message.parent_message_id,parent_message_id:''})
      }
      return await sendGenieMessage(message);
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: ({
      chatRoomId,
      message,
      isRetry,
      botType,
      parentMessageId,
      messageId,
      otherUserId,
    }): MutationContext => {
   
      const messageObj = transformGenieMessage(message)

      const query = QueryKeyGenerator.GenieChatMessages(chatRoomId);

      queryClient.cancelQueries({ queryKey: query });

      const previousData =
        queryClient.getQueryData<InfiniteData<Message[]>>(query);

      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return {
            pages: [[messageObj]],
            pageParams: [undefined],
          };
        }

        const updatedPages = isRetry
          ? updateMessageInPages(messageObj, data.pages)
          : addNewMessageToPages(messageObj, data.pages);

        return { ...data, pages: updatedPages };
      });

      if (onMutate) {
        onMutate({
          chatRoomId,
          message,
          isRetry,
          botType,
          parentMessageId,
          messageId,
          otherUserId,
        });
      }
      return { previousData, messageObj, query };
    },
    onSuccess: (data, variables, context: MutationContext | undefined) => {
      if (context) {
        const { messageObj, query } = context;

        queryClient.setQueryData<InfiniteData<Message[]>>(
          query,
          (currentData) => {
            if (!currentData) return currentData;

            if (messageObj.type === 'dateStamp') {
              return currentData;
            }

            const updatedMessage = {
              ...messageObj,
              sendStatus: 'sent' as const,
            };

            const updatedPages = updateMessageInPages(
              updatedMessage,
              currentData.pages
            );
            return { ...currentData, pages: updatedPages };
          }
        );
      }

      onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context: MutationContext | undefined) => {
      if (context) {
        const { previousData, query } = context;

        queryClient.setQueryData(query, previousData);
      }

      onError?.(error, variables, context);
    },
    ...options,
  });

  return chatMessageMutation;
}
