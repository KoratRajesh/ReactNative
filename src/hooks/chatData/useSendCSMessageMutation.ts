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
import { sendCSMessage, uploadImageToCloudinary, uploadImageToS3 } from '@api';

import { CSChatRoomMessage } from './useCSChatMessagesQuery';
import { addNewMessageToPages } from './utils';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import {
  useCreateCSTicket,
  useCreateTicketLocalCache,
} from '../customer-support';
import { useFetchInitData } from '../misc';
import { useState } from 'react';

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
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const { data: uploadSources } = useFetchInitData({
    select: (data) => data.awsUploadSources,
  });
  const awsUploadEnabled = uploadSources ? uploadSources['chat'] : false;
  const { data: createTicketLocalCache } = useCreateTicketLocalCache();
  const { mutateAsync: createCSTicket } = useCreateCSTicket();
  const [localRequestInProcess, setLocalRequestInProcess] = useState(false);
  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, message, sentFrom }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const hasTicketCache = !!createTicketLocalCache?.payload;

      if (hasTicketCache && !localRequestInProcess) {
        setLocalRequestInProcess(true);
        await createCSTicket({ tagId: createTicketLocalCache.payload.tagId });
      }

      if (message.type === 'media' && message.content[0].type === 'image') {
        const localPath = message.content[0].url;

        const data = awsUploadEnabled
          ? await uploadImageToS3({
              type: 'CHAT_IMAGE',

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
        await sendCSMessage({
          sentFrom,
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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },

    onMutate: async ({ chatRoomId, message, sentFrom }) => {
      if (!createTicketLocalCache?.payload) {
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
      }

      if (onMutate) {
        onMutate({ chatRoomId, message, sentFrom });
      }
    },
    onSuccess: (data, { chatRoomId, message, sentFrom }, context) => {
      if (createTicketLocalCache) {
        queryClient.removeQueries({
          exact: true,
          queryKey: QueryKeyGenerator.CreateTicketLocalCache(),
        });
        setLocalRequestInProcess(false);
      }
      if (onSuccess) {
        onSuccess(data, { chatRoomId, message, sentFrom }, context);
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
