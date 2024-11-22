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

import { createCSTicket, uploadImageToCloudinary, uploadImageToS3 } from '@api';
import { useAuth } from '../auth';
import { queryClient } from '@providers';
import { CSChatRoomMessage } from '../chatData';
import { addNewMessageToPages } from '../chatData/utils';
import { useFetchInitData } from '../misc';
import { CustomerSupportChatRoom } from '@types';

type ApiType = typeof createCSTicket;
type ApiParams = Parameters<ApiType>[0];
type ApiReturnType = ReturnType<ApiType>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useCreateCSTicket = ({ onError, onMutate, ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const updateLocalChatroomStatus = (roomId: string) => {
    const query = QueryKeyGenerator.CsChatRoom(roomId);
    queryClient.setQueryData<CustomerSupportChatRoom>(query, (data) => {
      if (!data) return;
      return { ...data, queryStatus: 'OPEN' };
    });
  };
  const { data: uploadSources } = useFetchInitData({
    select: (data) => data.awsUploadSources,
  });
  const awsUploadEnabled = uploadSources ? uploadSources['chat'] : false;

  const chatMessageMutation = useMutation({
    mutationFn: async (payload) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (!payload.messageDetails) {
        return await createCSTicket({ authToken, tagId: payload.tagId });
      }

      const { chatRoomId, sentFrom, message } = payload.messageDetails;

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

        await createCSTicket({
          authToken,
          tagId: payload.tagId,
          messageDetails: {
            chatRoomId,
            sentFrom,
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
          },
        });
        return;
      }

      await createCSTicket({
        authToken,
        tagId: payload.tagId,
        messageDetails: {
          chatRoomId,
          sentFrom,
          message,
        },
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({ messageDetails, tagId }) => {
      if (!messageDetails) return;
      updateLocalChatroomStatus(messageDetails.chatRoomId);
      const query = QueryKeyGenerator.CSChatMessages(messageDetails.chatRoomId);
      queryClient.setQueryData<InfiniteData<CSChatRoomMessage[]>>(
        query,
        (data) => {
          if (!data) {
            return;
          }
          const updatedPages = addNewMessageToPages(
            messageDetails.message,
            data.pages
          ) as Array<CSChatRoomMessage[]>;
          return { ...data, pages: updatedPages };
        }
      );
      if (onMutate) {
        onMutate({ tagId, messageDetails });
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
