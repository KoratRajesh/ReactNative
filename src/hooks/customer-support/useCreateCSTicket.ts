import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
} from '@tanstack/react-query';

import {
  createCSTicket,
  sendCSMessage,
  uploadImageToCloudinary,
  uploadImageToS3,
} from '@api';
import { useAuth } from '../auth';
import { queryClient } from '@providers';
import { CSChatRoomMessage } from '../chatData';
import { addNewMessageToPages } from '../chatData/utils';
import { useFetchInitData } from '../misc';

type SendWeMetState = typeof createCSTicket;
type ApiParams = Parameters<SendWeMetState>[0];
type ApiReturnType = ReturnType<SendWeMetState>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useCreateCSTicket = ({ onError, onMutate, ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { data: uploadSources } = useFetchInitData({
    select: (data) => data.awsUploadSources,
  });
  const awsUploadEnabled = uploadSources ? uploadSources['chat'] : false;

  const chatMessageMutation = useMutation({
    mutationFn: async ({ payload: { message, sentFrom, chatRoomId } }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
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
          sentFrom: sentFrom,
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
    onMutate: async (variables) => {
      const query = QueryKeyGenerator.CSChatMessages(
        variables.payload.chatRoomId
      );
      queryClient.setQueryData<InfiniteData<CSChatRoomMessage[]>>(
        query,
        (data) => {
          if (!data) {
            return;
          }
          const updatedPages = addNewMessageToPages(
            variables.payload.message,
            data.pages
          ) as Array<CSChatRoomMessage[]>;
          return { ...data, pages: updatedPages };
        }
      );
      if (onMutate) {
        onMutate(variables);
      }

      return true;
    },
    onError: (error, data, deletedMessages) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, data, deletedMessages);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useCreateCSTicket;
