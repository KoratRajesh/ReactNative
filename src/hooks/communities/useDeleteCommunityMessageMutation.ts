import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
} from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import type { Message } from '@types';
import { deleteCommunityMessage } from '@api';
import { deleteMessageFromPages } from '@hooks/chatData/utils';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type DeleteMessageApi = typeof deleteCommunityMessage;
type ApiParams = Parameters<DeleteMessageApi>[0];
type ApiReturnType = ReturnType<DeleteMessageApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, Message[]>,
  'mutationFn'
>;

const useDeleteCommunityMessageMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatroomId, messageId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await deleteCommunityMessage({
        authToken,
        chatroomId: chatroomId,
        messageId,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({ chatroomId, messageId }) => {
      const query = QueryKeyGenerator.CommunityChatMessages(chatroomId);
      let deletedMessages: Message[] = [];

      const data = queryClient.getQueryData<InfiniteData<Message[]>>(query);
      if (!data) return;
      const { pages: updatedPages, deletedMessages: deletedMessagesList } =
        deleteMessageFromPages(messageId, data.pages);
      deletedMessages = deletedMessagesList;

      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }
        return { ...data, pages: updatedPages };
      });

      if (onMutate) {
        onMutate({ chatroomId, messageId });
      }

      return deletedMessages;
    },
    onError: async (error, { chatroomId, messageId }, deletedMessages) => {
      const query = QueryKeyGenerator.CommunityChatMessages(chatroomId);

      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }

        if (deletedMessages && deletedMessages.length > 0) {
          const updatedPages = [...data.pages];
          const firstDeletedMessage = deletedMessages[0];
          const deletedMessageTime =
            firstDeletedMessage.type === 'dateStamp'
              ? firstDeletedMessage.time
              : firstDeletedMessage.createdAt;

          // Find the index and page at which deleted messages are to be inserted.
          let insertBeforeIndex = 0;
          let insertionPageIndex = 0;
          for (let index = 0; index < updatedPages.length; index++) {
            const page = updatedPages[index];
            const insertIndex = page.findIndex((message) => {
              if (!!message && message.type === 'dateStamp') {
                return message.time < deletedMessageTime;
              }

              return message.createdAt < deletedMessageTime;
            });

            if (insertIndex !== -1) {
              insertBeforeIndex = insertIndex;
              insertionPageIndex = index;
              break;
            }
          }

          /**
           * Insert deleted messages into the array and create a shallow copy to avoid
           * immutability issues.
           */
          const updatedPage: Message[] = [];
          for (
            let index = 0;
            index < updatedPages[insertionPageIndex].length;
            index++
          ) {
            if (index === insertBeforeIndex) {
              deletedMessages.forEach((deletedMessage) => {
                updatedPage.push(deletedMessage);
              });
            }

            updatedPage.push(updatedPages[insertionPageIndex][index]);
          }

          updatedPages[insertionPageIndex] = updatedPage;

          return { ...data, pages: updatedPages };
        }
      });

      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, { chatroomId, messageId }, deletedMessages);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useDeleteCommunityMessageMutation;
