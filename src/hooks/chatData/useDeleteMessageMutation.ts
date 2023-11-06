import {
  InfiniteData,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useDatabase, useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { deleteMessage } from '@api';
import { deleteMessageFromPages } from './utils';
import { Logger, QueryKeyGenerator } from '@utils';

import type { Message } from '@types';
import { addMessageToDB, deleteMessageFromDB } from './useChatListQuery';
import { Message as DBMessage } from '@db';
const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type DeleteMessageApi = typeof deleteMessage;
type ApiParams = Parameters<DeleteMessageApi>[0];
type ApiReturnType = ReturnType<DeleteMessageApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'> & {
  message: DBMessage;
};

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
  const database = useDatabase();
  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, messageId, message }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (
        message.status === 'failed' ||
        (message.status === 'sending' &&
          (Date.now() - message.createdAt) / 1000 > 15)
      ) {
        return await deleteMessage({
          authToken,
          chatRoomId,
          messageId,
          checkMessageExists: true,
        });
      }
      return await deleteMessage({
        authToken,
        chatRoomId,
        messageId,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async ({ chatRoomId, messageId, message }) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      let deletedMessages: Message[] = [];

      const data = queryClient.getQueryData<InfiniteData<Message[]>>(query);
      if (!data) return;
      const { pages: updatedPages, deletedMessages: deletedMessagesList } =
        deleteMessageFromPages(messageId, data.pages);
      deletedMessages = deletedMessagesList;

      await deleteMessageFromDB({
        database,
        messageId,
      });
      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }
        return { ...data, pages: updatedPages };
      });

      if (onMutate) {
        onMutate({ chatRoomId, messageId, message });
      }

      return deletedMessages;
    },
    onError: async (
      error,
      { chatRoomId, messageId, message },
      deletedMessages
    ) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      if (deletedMessages && deletedMessages.length > 0) {
        await addMessageToDB({
          chatroomId: chatRoomId,
          database: database,
          message: deletedMessages[0],
          messagesRef: null,
        });
      }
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
        onError(error, { chatRoomId, messageId, message }, deletedMessages);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useDeleteMessageMutation;
