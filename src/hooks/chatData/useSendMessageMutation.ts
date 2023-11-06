import {
  InfiniteData,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import Constants from 'expo-constants';
import { Message as DBMessage } from '@db';
import { useDatabase, useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { sendMessage, uploadImageToCloudinary } from '@api';
import { addNewMessageToPages, deleteMessageFromPages } from './utils';
import { Logger, QueryKeyGenerator } from '@utils';

import type { Message } from '@types';

import * as Haptics from 'expo-haptics';
import {
  addMessageToDB,
  deleteMessageFromDB,
  getMessageFromDB,
  // getMessageFromDB,
  updateLastMessageForChatroom,
} from './useChatListQuery/utils';
import Toast from 'react-native-toast-message';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SendMessageApi = typeof sendMessage;
type ApiParams = Parameters<SendMessageApi>[0];
type ApiReturnType = ReturnType<SendMessageApi>;
type ApiMessageParam = ApiParams['message'];

type MutationArgs = {
  chatRoomId: ApiParams['chatRoomId'];
  message: ApiMessageParam;
  isRetry?: boolean;
  isAutoResending?: boolean;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useSendMessageMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const database = useDatabase();
  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, message, isRetry }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (message.type === 'mediaReply' || message.type === 'textReply') {
        const parentMessageId = message.reply.messageId;
        const parentMessage = (await getMessageFromDB({
          database,
          messageId: parentMessageId,
        })) as DBMessage;
        const parentMessageJSON = JSON.parse(parentMessage.chatMessage);
        const sender = parentMessageJSON['senderId'];
        if (
          parentMessage.status === 'failed' ||
          (parentMessage.status === 'sending' &&
            (Date.now() - parentMessage.createdAt) / 1000 > 15 &&
            sender === message.senderId)
        ) {
          await sendMessage({
            authToken,
            chatRoomId,
            message: JSON.parse(parentMessage.chatMessage),
            isRetry: true,
          });
          parentMessage.updatedAt = parentMessage.updatedAt + 1;
          await addMessageToDB({
            chatroomId: chatRoomId,
            database: database,
            message: parentMessage,
            messagesRef: null,
          });
          if (
            message.type === 'mediaReply' &&
            message.content[0].type === 'image'
          ) {
            const localPath = message.content[0].url;

            const data = await uploadImageToCloudinary({
              type: 'CHAT_IMAGE',
              base64: '',
              filePath: localPath,
            });

            //       /**
            //        * At the time of writing, sending only a single image was supported. For that
            //        * reason, the image sending mechanism was designed to work for sending a single
            //        * image.
            //        */
            return await sendMessage({
              authToken,
              chatRoomId,
              message: {
                ...message,
                content: [
                  {
                    ...message.content[0],
                    url: data?.url,
                    cloudinaryPublicId: data?.publicId,
                  },
                ],
              },
              isRetry: isRetry,
            });
          }
          return await sendMessage({
            authToken,
            chatRoomId,
            message,
            isRetry: isRetry,
          });
        }
      }
      if (
        (message.type === 'media' || message.type === 'mediaReply') &&
        message.content[0].type === 'image'
      ) {
        const localPath = message.content[0].url;

        const data = await uploadImageToCloudinary({
          type: 'CHAT_IMAGE',
          base64: '',
          filePath: localPath,
        });

        /**
         * At the time of writing, sending only a single image was supported. For that
         * reason, the image sending mechanism was designed to work for sending a single
         * image.
         */
        return await sendMessage({
          authToken,
          chatRoomId,
          message: {
            ...message,
            content: [
              {
                ...message.content[0],
                url: data?.url,
                cloudinaryPublicId: data?.publicId,
              },
            ],
          },
          isRetry: isRetry,
        });

        return;
      }

      return await sendMessage({
        authToken,
        chatRoomId,
        message,
        isRetry: isRetry,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async ({ chatRoomId, message, isAutoResending }) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      if (isAutoResending) {
        message.sendStatus = 'autoResending';
        message.updatedAt = message.updatedAt + 10;
      }
      await addMessageToDB({
        database,
        message: message,
        chatroomId: chatRoomId,
        messagesRef: null,
      });

      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }
        const updatedPages = addNewMessageToPages(message, data.pages);

        updateLastMessageForChatroom({
          database,
          chatroomId: chatRoomId,
          message: message,
        });
        return { ...data, pages: updatedPages };
      });

      if (onMutate) {
        onMutate({ chatRoomId, message });
      }
    },
    onSuccess: async (data, { chatRoomId, message }) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      if (data) {
        if (data.msg_failure_reason === 'PARENT_DOCUMENT_MISSING') {
          if (message.type === 'mediaReply' || message.type === 'textReply') {
            const parentMessageId = message.reply.messageId;
            await deleteMessageFromDB({
              database: database,
              messageId: parentMessageId,
            });
            await deleteMessageFromDB({
              database: database,
              messageId: message.messageId,
            });
            const data =
              queryClient.getQueryData<InfiniteData<Message[]>>(query);
            if (!data) return;
            const { pages: updatedPages } = deleteMessageFromPages(
              parentMessageId,
              data.pages
            );
            const { pages: updatedMsgPages } = deleteMessageFromPages(
              message.messageId,
              updatedPages
            );
            Toast.show({
              type: 'warningToast',
              text1:
                'You cannot reply to this message as it was already deleted!',
            });
            queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
              if (!data) {
                return;
              }
              return { ...data, pages: updatedMsgPages };
            });
          }
        }
      }
    },
    onError: async (error, { chatRoomId, message }, context) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      message.sendStatus = 'failed';
      message.updatedAt = message.updatedAt - 1;
      await addMessageToDB({
        chatroomId: chatRoomId,
        database: database,
        message: message,
        messagesRef: null,
      });
      // await deleteMessageFromDB({
      //   database,
      //   messageId: message.messageId,
      // });
      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }

        const updatedPages = [...data.pages];
        updatedPages[0] = data.pages[0].map((storedMessage) => {
          if (storedMessage.type === 'dateStamp') {
            return storedMessage;
          }
          if (storedMessage.messageId === message.messageId) {
            return {
              ...storedMessage,
              sendStatus: 'failed',
            };
          }
          return storedMessage;
        });

        return { ...data, pages: updatedPages };
      });

      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, { chatRoomId, message }, context);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useSendMessageMutation;
