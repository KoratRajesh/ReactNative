import {
  InfiniteData,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import Constants from 'expo-constants';
import { readAsStringAsync } from 'expo-file-system';

import { useQueryClient } from '@providers';
import { useAuth } from '../auth';
import { CSChatRoomMessage } from './useCSChatMessagesQuery';

import { sendCSMessage, uploadImageToCloudinary } from '@api';
import { addNewMessageToPages } from './utils';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SendCSMessageApi = typeof sendCSMessage;
type ApiParams = Parameters<SendCSMessageApi>[0];
type ApiReturnType = ReturnType<SendCSMessageApi>;
type ApiMessageParam = ApiParams['message'];

type MutationArgs = {
  chatRoomId: ApiParams['chatRoomId'];
  message: ApiMessageParam;
  sentFrom: string;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useSendCSMessageMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, message, sentFrom }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (message.type === 'media' && message.content[0].type === 'image') {
        const localPath = message.content[0].url;
        const base64raw = await readAsStringAsync(localPath, {
          encoding: 'base64',
        });
        const pathFragments = localPath.split('.');
        const extension = pathFragments[pathFragments.length - 1];
        const base64 = `data:image/${extension};base64,${base64raw}`;
        const data = await uploadImageToCloudinary({
          type: 'CHAT_IMAGE',
          base64,
          filePath: localPath,
        });

        /**
         * At the time of writing, sending only a single image was supported. For that
         * reason, the image sending mechanism was designed to work for sending a single
         * image.
         */
        await sendCSMessage({
          sentFrom,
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
        });

        return;
      }

      await sendCSMessage({
        authToken,
        chatRoomId,
        message,
        sentFrom,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async ({ chatRoomId, message, sentFrom }) => {
      const query = QueryKeyGenerator.CSChatMessages(chatRoomId);
      queryClient.setQueryData<InfiniteData<CSChatRoomMessage[]>>(
        query,
        (data) => {
          if (!data) {
            return;
          }
          const updatedPages = addNewMessageToPages(
            message,
            data.pages
          ) as Array<CSChatRoomMessage[]>;
          return { ...data, pages: updatedPages };
        }
      );

      if (onMutate) {
        onMutate({ chatRoomId, message, sentFrom });
      }
    },
    onError: (error, { chatRoomId, message, sentFrom }, context) => {
      const query = QueryKeyGenerator.CSChatMessages(chatRoomId);
      queryClient.setQueryData<InfiniteData<CSChatRoomMessage[]>>(
        query,
        (data) => {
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
        }
      );

      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, { chatRoomId, message, sentFrom }, context);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useSendCSMessageMutation;
