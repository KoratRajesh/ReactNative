import {
  InfiniteData,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { sendMessage } from '@api';
import { getIsOnSameDay } from './utils';
import { Logger, QueryKeyGenerator } from '@utils';

import type { Message } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SendMessageApi = typeof sendMessage;
type ApiParams = Parameters<SendMessageApi>[0];
type ApiReturnType = ReturnType<SendMessageApi>;
type ApiMessageParam = ApiParams['message'];

type MutationArgs = {
  chatRoomId: ApiParams['chatRoomId'];
  message: ApiMessageParam;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useChatMessageMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const chatMessageMutation = useMutation({
    mutationFn: ({ chatRoomId, message }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return sendMessage({
        authToken,
        chatRoomId,
        message,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async ({ chatRoomId, message }) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }

        const updatedPages = [...data.pages];

        let isOnSameDay = false;
        const latestMessage = data.pages[0][0];

        // Add datestamp message if needed.
        if (data.pages[0].length > 0 && latestMessage.type !== 'dateStamp') {
          isOnSameDay = getIsOnSameDay(
            message.createdAt,
            latestMessage.createdAt
          );

          if (!isOnSameDay) {
            updatedPages[0].unshift({
              time: message.createdAt,
              type: 'dateStamp',
            });
          }
        }

        updatedPages[0] = [message, ...updatedPages[0]];

        return { ...data, pages: updatedPages };
      });

      if (onMutate) {
        onMutate({ chatRoomId, message });
      }
    },
    onError: (error, { chatRoomId, message }, context) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }

        const updatedPages = [...data.pages];
        updatedPages[0] = data.pages[0].map((storedMessage) => {
          if (
            storedMessage.type !== 'dateStamp' &&
            storedMessage.messageId === message.messageId
          ) {
            return {
              ...storedMessage,
              sendStatus: 'failed',
            };
          }

          return storedMessage;
        });

        return { ...data, pages: updatedPages };
      });

      Logger.error({
        error: new Error(
          `
          Failed to send message to chatroom ${chatRoomId}:
          ${JSON.stringify(message)}
          `,
          { cause: error }
        ),
      });

      if (onError) {
        onError(error, { chatRoomId, message }, context);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useChatMessageMutation;
