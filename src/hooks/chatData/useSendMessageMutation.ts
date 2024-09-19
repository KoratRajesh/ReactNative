import * as Haptics from 'expo-haptics';

import type { DBMessage, Message } from '@types';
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
import {
  addMessageToRealm,
  addOrUpdateMessageToRealm,
  deleteMessageFromRealm,
  getRealmMessageById,
} from '@db';
import {
  addNewMessageToPages,
  deleteMessageFromPages,
  findMessageInPages,
  updateMessageInPages,
} from './utils';
import { sendMessage, uploadImageToCloudinary, uploadImageToS3 } from '@api';

import Toast from 'react-native-toast-message';
import { useAuth } from '../auth';
import { useFetchInitData } from '@hooks';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';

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
  const { data: uploadSources } = useFetchInitData({
    select: (data) => data.awsUploadSources,
  });
  const awsUploadEnabled = uploadSources ? uploadSources['chat'] : false;
  const realm = useRealm();
  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, message, isRetry }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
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
        if (messageIndex !== -1 && pageIndex !== -1) {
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

            const data = awsUploadEnabled
              ? await uploadImageToS3({
                  type: 'CHAT_IMAGE',
                  // base64: '',
                  filePath: localPath,
                })
              : await uploadImageToCloudinary({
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
                  awsUploadEnabled
                    ? {
                        ...message.content[0],
                        url: data?.url ?? '',
                        awsPublicId: data?.awsId,
                        thumbnailUrl: data?.url ?? '',
                      }
                    : {
                        ...message.content[0],
                        url: data?.url ?? '',
                        cloudinaryPublicId: data?.cloudinaryPublicId,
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
        const data = awsUploadEnabled
          ? await uploadImageToS3({
              type: 'CHAT_IMAGE',
              // base64: '',
              filePath: localPath,
            })
          : await uploadImageToCloudinary({
              type: 'CHAT_IMAGE',
              base64: '',
              filePath: localPath,
            });
        return await sendMessage({
          authToken,
          chatRoomId,
          message: {
            ...message,
            content: [
              awsUploadEnabled
                ? {
                    ...message.content[0],
                    url: data?.url ?? '',
                    awsPublicId: data?.awsId,
                    thumbnailUrl: data?.url ?? '',
                  }
                : {
                    ...message.content[0],
                    url: data?.url ?? '',
                    cloudinaryPublicId: data?.cloudinaryPublicId,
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

        const data = awsUploadEnabled
          ? await uploadImageToS3({
              type: 'CHAT_IMAGE',
              // base64: '',
              filePath: localPath,
            })
          : await uploadImageToCloudinary({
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
              awsUploadEnabled
                ? {
                    ...message.content[0],
                    url: data?.url ?? '',
                    awsPublicId: data?.awsId,
                    thumbnailUrl: data?.url ?? '',
                  }
                : {
                    ...message.content[0],
                    url: data?.url ?? '',
                    cloudinaryPublicId: data?.cloudinaryPublicId,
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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({ chatRoomId, message, isAutoResending, isRetry }) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      if (isAutoResending) {
        message.sendStatus = 'autoResending';
        message.updatedAt = message.updatedAt + 10;
      }
      // await addMessageToDB({
      //   database,
      //   message: message,
      //   chatroomId: chatRoomId,
      //   messagesRef: null,
      // });
      if (!isRetry) {
        addMessageToRealm({
          realm,
          message: {
            chatMessage: JSON.stringify(message),
            chatroomId: chatRoomId,
            createdAt: message.createdAt,
            messageId: message.messageId,
            status: 'sending',
            type: message.type,
            updatedAt: message.updatedAt,
          },
        });
      } else {
        addOrUpdateMessageToRealm({
          realm,
          message: {
            chatMessage: JSON.stringify(message),
            chatroomId: chatRoomId,
            createdAt: message.createdAt,
            messageId: message.messageId,
            status: 'sending',
            type: message.type,
            updatedAt: message.updatedAt,
          },
        });
      }
      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }
        const updatedPages = isRetry
          ? updateMessageInPages(message, data.pages)
          : addNewMessageToPages(message, data.pages);

        return { ...data, pages: updatedPages };
      });
      setTimeout(() => {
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
          // forceAddMessageToDB({
          //   message: newMessage,
          //   chatroomId: chatRoomId,
          //   database: database,
          //   messagesRef: undefined,
          // });
          addOrUpdateMessageToRealm({
            realm,
            message: {
              chatMessage: JSON.stringify({ ...message, sendStatus: 'failed' }),
              chatroomId: chatRoomId,
              createdAt: message.createdAt,
              messageId: message.messageId,
              status: 'failed',
              type: message.type,
              updatedAt: message.updatedAt,
            },
          });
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
        }
      }, 15000);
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
            const parentMessage = getRealmMessageById({
              realm,
              messageId: parentMessageId,
            }) as DBMessage;

            if (parentMessage && authToken) {
              const messagePayload = JSON.parse(
                parentMessage.chatMessage as string
              ) as Message;
              await sendMessage({
                authToken,
                chatRoomId: chatRoomId,
                message: messagePayload,
              });
              await sendMessage({
                authToken,
                chatRoomId: chatRoomId,
                message: message,
              });
              return;
            } else {
              deleteMessageFromRealm({ realm, messageId: parentMessageId });
              deleteMessageFromRealm({ realm, messageId: message.messageId });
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
              queryClient.setQueryData<InfiniteData<Message[]>>(
                query,
                (data) => {
                  if (!data) {
                    return;
                  }
                  return { ...data, pages: updatedMsgPages };
                }
              );
            }
          }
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
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      message.sendStatus = 'failed';

      // await deleteMessageFromDB({
      //   database,
      //   messageId: message.messageId,
      // });
      addOrUpdateMessageToRealm({
        realm,
        message: {
          chatMessage: JSON.stringify({ ...message, sendStatus: 'failed' }),
          chatroomId: chatRoomId,
          createdAt: message.createdAt,
          messageId: message.messageId,
          status: 'failed',
          type: message.type,
          updatedAt: message.updatedAt,
        },
      });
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
