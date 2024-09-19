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
import { addMessageToRealm, deleteMessageFromRealm } from '@db';

import type { Message } from '@types';
import { deleteMessage } from '@api';
import { deleteMessageFromPages } from './utils';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';

type DeleteMessageApi = typeof deleteMessage;
type ApiParams = Parameters<DeleteMessageApi>[0];
type ApiReturnType = ReturnType<DeleteMessageApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, Message[]>,
  'mutationFn'
>;

const useDeleteMessageMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const realm = useRealm();
  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, messageId, checkMessageExists }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await deleteMessage({
        authToken,
        chatRoomId,
        messageId,
        checkMessageExists,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({ chatRoomId, messageId }) => {
      deleteMessageFromRealm({ realm, messageId });

      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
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
        onMutate({ chatRoomId, messageId });
      }

      return deletedMessages;
    },
    onError: async (
      error,
      { chatRoomId, messageId, checkMessageExists },
      deletedMessages
    ) => {
      if (checkMessageExists) {
        const query = QueryKeyGenerator.ChatMessages(chatRoomId);

        const data = queryClient.getQueryData<InfiniteData<Message[]>>(query);
        if (!data) return;
        const { pages: updatedPages } = deleteMessageFromPages(
          messageId,
          data.pages
        );

        queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
          if (!data) {
            return;
          }
          return { ...data, pages: updatedPages };
        });
        return;
      }
      if (
        deletedMessages &&
        (deletedMessages?.length ?? 0) > 0 &&
        deletedMessages[0].type != 'dateStamp'
      )
        addMessageToRealm({
          realm,
          message: {
            chatMessage: JSON.stringify(deleteMessage[0]),
            chatroomId: chatRoomId,
            createdAt: deletedMessages[0].createdAt,
            messageId: deletedMessages[0].messageId,
            status: 'sent',
            type: deletedMessages[0].type,
            updatedAt: deletedMessages[0].updatedAt,
          },
        });
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);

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
        onError(error, { chatRoomId, messageId }, deletedMessages);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useDeleteMessageMutation;
