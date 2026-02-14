import * as Haptics from 'expo-haptics';

import { sendMessage, uploadImageToS3 } from '@api';
import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
} from '@tanstack/react-query';
import type { Message, MessageRaw } from '@types';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import {
  addNewMessageToPages,
  deleteMessageFromPages,
  findMessageInPages,
  updateMessageInPages,
} from './utils';

import { useQueryClient } from '@providers';
import { useRef } from 'react';
import Toast from 'react-native-toast-message';
import { useAuth } from '../auth';
import { AnalyticsManager, EventEnum } from '@managers';
import { useUserDetailsQuery } from '@hooks';
import firestore from '@react-native-firebase/firestore';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
// import { forceAddMessageToDB } from './useChatListQuery';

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
  const { data: userData } = useUserDetailsQuery();
  const myLastSequenceNumber = useRef<number>(-1);
  const inFlightMessages = useRef(new Set<string>());
  const messageTimeouts = useRef(new Map<string, NodeJS.Timeout>());
  const uploadImage = async (localPath: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const data = await uploadImageToS3({
      type: 'CHAT_IMAGE',
      // base64: '',
      filePath: localPath,
    });
    return data;
  };

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, message, isRetry }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (!chatRoomId) return;

      if (!isRetry && inFlightMessages.current.has(message.messageId)) {
        console.warn(
          `Duplicate send attempt prevented for message: ${message.messageId}`
        );
        return;
      }
      try {
        if (myLastSequenceNumber.current === -1) {
          const lastMessageSnapshot = await firestore()
            .collection('chatrooms_v2')
            .doc(chatRoomId)
            .collection('chats')
            .where('sender', '==', userData?.userId)
            .orderBy('created_at', 'desc')
            .limit(1)
            .get();

          if (!lastMessageSnapshot.empty) {
            const lastMessageData =
              lastMessageSnapshot.docs[0].data() as MessageRaw;
            myLastSequenceNumber.current = lastMessageData.sender_seq_num ?? 0;
          } else {
            myLastSequenceNumber.current = 0;
          }
        }
        if (!isRetry && !inFlightMessages.current.has(message.messageId)) {
          myLastSequenceNumber.current++;
        }
        message.senderSeqNum = myLastSequenceNumber.current;
      } catch (error) {
        console.log('>>error', error);
      }
      const serverTimestampDelta =
        primitiveStorage.getNumber(MetaInfoStorageKeys.ServerTimestampDelta) ??
        0;
      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName: 'Send to Firestore RTT',
        properties: {
          chatRoomId,
          messageId: message.messageId,
          sendAt: Date.now() + serverTimestampDelta,
          type: 'send',
        },
      });
      AnalyticsManager.logEmbraceMessage(`SEND_RTT`, 'info', {
        chatRoomId,
        messageId: message.messageId,
        sendAt: (Date.now() + serverTimestampDelta).toString(),
        type: 'send',
      });
      inFlightMessages.current.add(message.messageId);
      if (message.type === 'mediaReply' || message.type === 'textReply') {
        const parentMessageId = message.reply.messageId;

        const queryData = queryClient.getQueryData<InfiniteData<Message[]>>(
          QueryKeyGenerator.ChatMessages(chatRoomId)
        );

        if (!queryData) return;

        const { messageIndex, pageIndex } = findMessageInPages(
          parentMessageId,
          queryData.pages
        );
        if (messageIndex === -1 || pageIndex === -1) return;

        const parentMessageJSON = queryData.pages[pageIndex][messageIndex];
        const sender = parentMessageJSON['senderId'];
        if (
          parentMessageJSON.status === 'failed' ||
          (parentMessageJSON.status === 'sending' &&
            (Date.now() - parentMessageJSON.createdAt) / 1000 > 15 &&
            sender === message.senderId)
        ) {
          await sendMessage({
            authToken,
            chatRoomId,
            message: parentMessageJSON,
            isRetry: true,
          });
        }
        if (
          message.type === 'mediaReply' &&
          message.content[0].type === 'image'
        ) {
          const localPath = message.content[0].url;

          const data = await uploadImage(localPath);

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
                  url: data?.url ?? '',
                  awsPublicId: data?.awsId,
                  thumbnailUrl: data?.url ?? '',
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

      if (message.type === 'povReply' && typeof message.content !== 'string') {
        const localPath = message.content[0].url;
        if (message.content[0].type === 'gif') {
          return await sendMessage({
            authToken,
            chatRoomId,
            message,
            isRetry: isRetry,
          });
        }
        const data = await uploadImage(localPath);
        return await sendMessage({
          authToken,
          chatRoomId,
          message: {
            ...message,
            content: [
              {
                ...message.content[0],
                url: data?.url ?? '',
                awsPublicId: data?.awsId,
                thumbnailUrl: data?.url ?? '',
              },
            ],
          },
          isRetry: isRetry,
        });
      }

      if (
        (message.type === 'media' || message.type === 'mediaReply') &&
        message.content[0].type === 'image'
      ) {
        const localPath = message.content[0].url;

        const data = await uploadImage(localPath);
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
                url: data?.url ?? '',
                awsPublicId: data?.awsId,
                thumbnailUrl: data?.url ?? '',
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
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({ chatRoomId, message, isAutoResending, isRetry }) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);

      if (!isRetry) {
        const currentData =
          queryClient.getQueryData<InfiniteData<Message[]>>(query);
        if (currentData) {
          const { messageIndex } = findMessageInPages(
            message.messageId,
            currentData.pages
          );
          if (messageIndex !== -1) {
            console.warn(
              `Duplicate message prevented in cache: ${message.messageId}`
            );
            return;
          }
        }
      }

      if (isAutoResending) {
        message.sendStatus = 'autoResending';
        message.updatedAt = message.updatedAt + 10;
      }
      const dbMessage = {
        jsonMessage: message,
        chatroomId: chatRoomId,
        createdAt: message.createdAt,
        messageId: message.messageId,
        status: 'sending',
        type: message.type,
        updatedAt: message.updatedAt,
      };

      // Optimistically add message to query cache
      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }
        const updatedPages = isRetry
          ? updateMessageInPages(dbMessage, data.pages)
          : addNewMessageToPages(dbMessage, data.pages);
        return { ...data, pages: updatedPages };
      });

      // Clear any existing timeout for this message
      const existingTimeout = messageTimeouts.current.get(message.messageId);
      if (existingTimeout) {
        clearTimeout(existingTimeout);
      }

      const timeoutId = setTimeout(() => {
        if (inFlightMessages.current.has(message.messageId)) {
          const data = queryClient.getQueryData<InfiniteData<Message[]>>(query);
          if (!data) return;
          const { pageIndex, messageIndex } = findMessageInPages(
            message.messageId,
            data.pages
          );
          if (pageIndex === -1 || messageIndex === -1) return;
          const pageMessage = data.pages[pageIndex][messageIndex];
          if (pageMessage.type === 'dateStamp') return;

          if (pageMessage.sendStatus === 'sending') {
            // Mark message as failed in query cache only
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

            AnalyticsManager.logEvent({
              eventType: EventEnum.Chatroom,
              eventName: 'Retry Option Visible',
              properties: {
                chatRoomId,
                messageId: message.messageId,
                reason: 'timeout',
              },
            });
            AnalyticsManager.logEmbraceMessage(`RETRY_OPTION_VISIBLE`, 'info', {
              chatRoomId,
              messageId: message.messageId,
              reason: 'timeout',
            });
          }
        }
        messageTimeouts.current.delete(message.messageId);
      }, 15000);

      messageTimeouts.current.set(message.messageId, timeoutId);
      if (onMutate) {
        onMutate({ chatRoomId, message });
      }
    },
    onSuccess: async (data, { chatRoomId, message }) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);

      inFlightMessages.current.delete(message.messageId);
      const timeoutId = messageTimeouts.current.get(message.messageId);
      if (timeoutId) {
        clearTimeout(timeoutId);
        messageTimeouts.current.delete(message.messageId);
      }

      if (!data) return;
      if (data.msg_failure_reason !== 'PARENT_DOCUMENT_MISSING') return;

      if (message.type === 'mediaReply' || message.type === 'textReply') {
        const parentMessageId = message.reply.messageId;
        // Get parent message from query cache
        const queryData =
          queryClient.getQueryData<InfiniteData<Message[]>>(query);
        if (!queryData) return;

        const { messageIndex: parentMsgIndex, pageIndex: parentPageIndex } =
          findMessageInPages(parentMessageId, queryData.pages);

        let parentMessage: Message | undefined;
        if (parentMsgIndex !== -1 && parentPageIndex !== -1) {
          parentMessage = queryData.pages[parentPageIndex][parentMsgIndex];
        }

        if (parentMessage && authToken && parentMessage.type !== 'dateStamp') {
          // Resend parent message first, then the reply
          await sendMessage({
            authToken,
            chatRoomId: chatRoomId,
            message: parentMessage.jsonMessage,
          });
          await sendMessage({
            authToken,
            chatRoomId: chatRoomId,
            message: message,
          });
          return;
        } else {
          // Delete both messages from query cache only
          const data = queryClient.getQueryData<InfiniteData<Message[]>>(query);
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
      // const newMessage = { ...message, sendStatus: 'sent' };
      // forceAddMessageToDB({
      //   message: newMessage,
      //   chatroomId: chatRoomId,
      //   database: database,
      //   messagesRef: undefined,
      // });
    },
    onError: async (error, { chatRoomId, message }, context) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);

      // Clean up tracking
      inFlightMessages.current.delete(message.messageId);
      const timeoutId = messageTimeouts.current.get(message.messageId);
      if (timeoutId) {
        clearTimeout(timeoutId);
        messageTimeouts.current.delete(message.messageId);
      }

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      message.sendStatus = 'failed';

      // await deleteMessageFromDB({
      //   database,
      //   messageId: message.messageId,
      // });
      // Mark message as failed in query cache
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

      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName: 'Send Failure',
        properties: {
          chatRoomId,
          messageId: message.messageId,
          error: error instanceof Error ? error.message : String(error),
        },
      });
      AnalyticsManager.logEmbraceMessage(`SEND_FAILURE`, 'error', {
        chatRoomId,
        messageId: message.messageId,
        error: error instanceof Error ? error.message : String(error),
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
