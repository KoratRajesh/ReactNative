import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  retryCondition,
  retryDelayCondition,
} from '@utils/networkErrorMapping';
import { retryMessage, sendGenieMessage, uploadImageToS3 } from '@api';

import { GenieMessageModelRaw } from '@api/v1/chat/send/types';
import { Message } from '@types';
import { QueryKeyGenerator } from '@utils';
import { transformGenieMessage } from '@hooks/chatData/utils/transformRawMessage';
import { updateMessageInPages } from '@hooks/chatData/utils';
import { useAuth } from '@hooks';
import { useRef } from 'react';

type MutationArgs = {
  chatRoomId: string;
  message: GenieMessageModelRaw;
  botType: BotType;
  isRetry: boolean;
  parentMessageId: string;
  messageId: string;
  otherUserId: number;
  retryForGroupdId?: string;
  requestId?: string;
};

type BotType =
  | 'EXPLAIN_MESSAGE'
  | 'CONVERSATION_STARTER'
  | 'PERSONALISED_MESSAGE'
  | 'REPLY_MESSAGE'
  | 'IMAGE_MESSAGE'
  | 'TEXT_MESSAGE'
  | 'CONVERSATION_STARTER_V2'
  | 'TEXT'
  | 'TEXT_REPLY'
  | 'PROFILE_SUMMARY'
  | 'FREE_TEXT'
  | 'FREE_TEXT_REPLY';

type SendMessageApi = typeof sendGenieMessage;
type MutationContext = {
  previousData: InfiniteData<Message[]> | undefined;
  messageObj: Message;
  query: readonly unknown[];
};
type ApiReturnType = ReturnType<SendMessageApi>;
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

export default function useSendGenieMessageMutation({
  onError,
  onMutate,
  onSuccess,
  ...options
}: Options = {}) {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const uploadedImageUrlRef = useRef<string | undefined>(undefined);

  const chatMessageMutation = useMutation({
    mutationFn: async ({ message, isRetry, retryForGroupdId, requestId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const uploadImage = async (localPath: string) => {
        const data = await uploadImageToS3({
          type: 'CHAT_IMAGE',
          // base64: '',
          filePath: localPath,
        });
        return data;
      };
      if (
        message.message_type === 'IMAGE_MESSAGE' &&
        (message.content?.media?.length ?? 0) > 0
      ) {
        const firstMedia = message.content?.media?.[0];
        const imageUrl = firstMedia?.image_url;
        const isLocalPath =
          imageUrl &&
          !imageUrl.startsWith('http://') &&
          !imageUrl.startsWith('https://');
        let finalImageUrl = imageUrl;
        if (isLocalPath) {
          const data = await uploadImage(imageUrl);
          finalImageUrl = data?.url ?? '';
          uploadedImageUrlRef.current = finalImageUrl;
        }
        return await sendGenieMessage({
          ...message,
          content: {
            ...message.content,
            media: [
              {
                image_url: finalImageUrl ?? '',
                image_caption: firstMedia?.image_caption ?? '',
              },
            ],
          },
        });
      }
      if (isRetry) {
        return await retryMessage({
          ...message,
          retry_message_id: message.parent_message_id,
          retry_for_group_id: retryForGroupdId,
          request_id: requestId,
        });
      }
      return await sendGenieMessage(message);
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({
      chatRoomId,
      message,
      isRetry,
      botType,
      parentMessageId,
      messageId,
      otherUserId,
    }): Promise<MutationContext> => {
      const messageObj = transformGenieMessage(message);

      const query = QueryKeyGenerator.GenieChatMessages(chatRoomId);

      await queryClient.cancelQueries({ queryKey: query });

      const previousData =
        queryClient.getQueryData<InfiniteData<Message[]>>(query);

      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return {
            pages: [[messageObj]],
            pageParams: [undefined],
          };
        }

        const updatedPages = updateMessageInPages(messageObj, data.pages);

        return { ...data, pages: updatedPages };
      });

      if (onMutate) {
        onMutate({
          chatRoomId,
          message,
          isRetry,
          botType,
          parentMessageId,
          messageId,
          otherUserId,
        });
      }
      return { previousData, messageObj, query };
    },
    onSuccess: (data, variables, context: MutationContext | undefined) => {
      if (context) {
        const { messageObj, query } = context;

        queryClient.setQueryData<InfiniteData<Message[]>>(
          query,
          (currentData) => {
            if (!currentData) return currentData;

            if (messageObj.type === 'dateStamp') {
              return currentData;
            }

            const s3Url = uploadedImageUrlRef.current;
            uploadedImageUrlRef.current = undefined;
            const updatedMessage = {
              ...messageObj,
              sendStatus: 'sent' as const,
              ...(s3Url &&
                messageObj.type !== 'dateStamp' &&
                'content' in messageObj &&
                typeof messageObj.content === 'object' &&
                messageObj.content !== null &&
                'media' in messageObj.content &&
                (messageObj.content as { media?: unknown[] }).media?.length && {
                  content: {
                    ...messageObj.content,
                    media: [
                      {
                        ...(messageObj.content as { media: unknown[] })
                          .media[0],
                        imageUrl: s3Url,
                      },
                    ],
                  },
                }),
            };

            const updatedPages = updateMessageInPages(
              updatedMessage,
              currentData.pages
            );
            return { ...currentData, pages: updatedPages };
          }
        );
      }

      onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context: MutationContext | undefined) => {
      if (context) {
        const { previousData, query } = context;

        queryClient.setQueryData(query, previousData);
      }

      onError?.(error, variables, context);
    },
    ...options,
  });

  return chatMessageMutation;
}
