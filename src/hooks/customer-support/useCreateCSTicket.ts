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
import { CSChatRoomMessage, useCSChatRoomIdQuery } from '../chatData';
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

const useCreateCSTicket = ({
  onError,
  onMutate,
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { data: csChatRoomId = '' } = useCSChatRoomIdQuery();

  const updateLocalChatroomStatus = () => {
    queryClient.setQueryData<CustomerSupportChatRoom>(
      QueryKeyGenerator.CsChatRoom(),
      (data) => {
        if (!data) return;
        return { ...data, queryStatus: 'OPEN' };
      }
    );
  };

  const updateLocalChatroomMessages = (
    messageDetails?: ApiParams['messageDetails']
  ) => {
    if (!messageDetails) return;
    const query = QueryKeyGenerator.CSChatMessages(csChatRoomId);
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
  };

  const { data: uploadSources } = useFetchInitData({
    select: (data) => data.awsUploadSources,
  });
  const awsUploadEnabled = uploadSources ? uploadSources['chat'] : false;

  const chatMessageMutation = useMutation({
    mutationFn: async (payload) => {
      console.log('payload', payload);
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (!payload.messageDetails) {
        return await createCSTicket({ authToken, tagId: payload.tagId });
      }

      const { sentFrom, message } = payload.messageDetails;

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
      updateLocalChatroomStatus();
      updateLocalChatroomMessages(messageDetails);
      if (onMutate) {
        onMutate({ tagId, messageDetails });
      }

      return true;
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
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
