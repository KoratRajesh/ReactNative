import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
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
import type { Message, MessageRaw } from '@types';
import {
  addNewMessageToPages,
  deleteMessageFromPages,
  findMessageInPages,
  updateMessageInPages,
} from './utils';
import { sendMessage, uploadImageToS3 } from '@api';

import Toast from 'react-native-toast-message';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { useRef } from 'react';
import { useUserDetailsQuery } from '@hooks';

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

type UploadResult = Awaited<ReturnType<typeof uploadImageToS3>>;

type QueueEntry = {
  messageId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  task: () => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  resolve: (value: any) => void;
  reject: (error: unknown) => void;
};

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

  // Per-chatroom queues for sequential message sending
  const messageQueues = useRef(new Map<string, QueueEntry[]>());
  const processingChatRooms = useRef(new Set<string>());

  const uploadImage = async (localPath: string): Promise<UploadResult> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return await uploadImageToS3({
      type: 'CHAT_IMAGE',
      filePath: localPath,
    });
  };

  // Drain the queue for a chatroom one task at a time
  const processQueue = async (chatRoomId: string): Promise<void> => {
    if (processingChatRooms.current.has(chatRoomId)) return;
    processingChatRooms.current.add(chatRoomId);

    const queue = messageQueues.current.get(chatRoomId)!;
    while (queue.length > 0) {
      const entry = queue[0];
      try {
        const result = await entry.task();
        // Guard: entry may have been spliced out by the timeout while we awaited
        if (queue[0] === entry) {
          queue.shift();
          entry.resolve(result);
        }
      } catch (error) {
        if (queue[0] === entry) {
          queue.shift();
        }
        entry.reject(error);
      }
    }

    processingChatRooms.current.delete(chatRoomId);
  };

  // Enqueue a send task — returns a promise that resolves when the task completes
  const enqueueMessage = (
    chatRoomId: string,
    messageId: string,
    task: () => Promise<Awaited<ApiReturnType>>
  ): Promise<Awaited<ApiReturnType>> =>
    new Promise<Awaited<ApiReturnType>>((resolve, reject) => {
      if (!messageQueues.current.has(chatRoomId)) {
        messageQueues.current.set(chatRoomId, []);
      }
      messageQueues.current
        .get(chatRoomId)!
        .push({ messageId, task, resolve, reject });
      void processQueue(chatRoomId);
    });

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

      // Mark in-flight before entering the queue so duplicates are blocked
      // even while the message is waiting its turn
      inFlightMessages.current.add(message.messageId);

      // Await upload BEFORE enqueuing. This lets non-upload messages (e.g. text)
      // skip ahead in the queue while this message's media is still uploading —
      // matching Instagram/Facebook Messenger behaviour.
      let uploadResults: (UploadResult | null)[] = [];
      if (
        message.type === 'mediaReply' &&
        message.content[0]?.type === 'image'
      ) {
        const settled = await Promise.allSettled(
          message.content.map((c) => uploadImage(c.url))
        );
        uploadResults = settled.map((res) => {
          if (res.status === 'rejected') {
            console.error('Image upload failed:', res.reason);
            return null;
          }
          return res.value;
        });
      } else if (
        message.type === 'media' &&
        message.content[0]?.type === 'image'
      ) {
        const settled = await Promise.allSettled(
          message.content.map((c) => uploadImage(c.url))
        );
        uploadResults = settled.map((res) => {
          if (res.status === 'rejected') {
            console.error('Image upload failed:', res.reason);
            return null;
          }
          return res.value;
        });
      } else if (
        message.type === 'povReply' &&
        typeof message.content !== 'string' &&
        message.content[0]?.type !== 'gif'
      ) {
        const settled = await Promise.allSettled(
          message.content.map((c) => uploadImage(c.url))
        );
        uploadResults = settled.map((res) => {
          if (res.status === 'rejected') {
            console.error('Image upload failed:', res.reason);
            return null;
          }
          return res.value;
        });
      }

      // If the 15s timeout fired during upload and evicted this message, bail out.
      if (!inFlightMessages.current.has(message.messageId)) return;

      // Enqueue the actual API call — processed sequentially per chatroom.
      // Media messages only reach this point after their upload is done.
      return enqueueMessage(chatRoomId, message.messageId, async () => {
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
              myLastSequenceNumber.current =
                lastMessageData.sender_seq_num ?? 0;
            } else {
              myLastSequenceNumber.current = 0;
            }
          }
          // Increment in queue order so sequence numbers reflect send order
          if (
            !isRetry
            // && ['text', 'textReply'].includes(message.type)
          ) {
            myLastSequenceNumber.current++;
          }
          message.senderSeqNum = myLastSequenceNumber.current;
        } catch (error) {
          console.log('>>error', error);
        }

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
            return await sendMessage({
              authToken,
              chatRoomId,
              message: {
                ...message,
                content: message.content.map((item, index) => ({
                  ...item,
                  url: uploadResults[index]?.url ?? '',
                  awsPublicId: uploadResults[index]?.awsId,
                  thumbnailUrl: uploadResults[index]?.url ?? '',
                })),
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

        if (
          message.type === 'povReply' &&
          typeof message.content !== 'string'
        ) {
          if (message.content[0].type === 'gif') {
            return await sendMessage({
              authToken,
              chatRoomId,
              message,
              isRetry: isRetry,
            });
          }
          if (message.content[0].type === 'image') {
            return await sendMessage({
              authToken,
              chatRoomId,
              message: {
                ...message,
                content: message.content.map((item, index) => ({
                  ...item,
                  url: uploadResults[index]?.url ?? '',
                  awsPublicId: uploadResults[index]?.awsId,
                  thumbnailUrl: uploadResults[index]?.url ?? '',
                })),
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

        if (
          (message.type === 'media' || message.type === 'mediaReply') &&
          message.content[0].type === 'image'
        ) {
          return await sendMessage({
            authToken,
            chatRoomId,
            message: {
              ...message,
              content: message.content.map((item, index) => ({
                ...item,
                url: uploadResults[index]?.url ?? '',
                awsPublicId: uploadResults[index]?.awsId,
                thumbnailUrl: uploadResults[index]?.url ?? '',
              })),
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

            // Remove message from the queue so subsequent messages are not blocked
            inFlightMessages.current.delete(message.messageId);
            const queue = messageQueues.current.get(chatRoomId);
            if (queue) {
              const idx = queue.findIndex(
                (e) => e.messageId === message.messageId
              );
              if (idx !== -1) {
                const [removed] = queue.splice(idx, 1);
                removed.reject(new Error('Message send timed out'));
              }
            }

            AnalyticsManager.logEvent({
              eventType: EventEnum.Chatroom,
              eventName: 'Retry Option Visible',
              properties: {
                chatRoomId,
                messageId: message.messageId,
                reason: 'timeout',
              },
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
