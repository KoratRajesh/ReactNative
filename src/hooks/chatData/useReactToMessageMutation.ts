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
import type { Message, UserProfile } from '@types';
import { findMessageInPages, updateMessageInPages } from './utils';

import { sendReaction } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type SendReactionApi = typeof sendReaction;
type ApiParams = Parameters<SendReactionApi>[0];
type ApiReturnType = ReturnType<SendReactionApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, number>,
  'mutationFn'
>;

const useReactToMessageMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const reactToMessageMutation = useMutation({
    mutationFn: ({ chatRoomId, messageId, reaction }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return sendReaction({
        authToken,
        chatRoomId,
        messageId,
        reaction,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({ chatRoomId, messageId, reaction }) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);

      const localReactionId = Math.round(Math.random() * 100);
      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }

        // Find message and return the same data in case message isn't found.
        const { messageIndex, pageIndex } = findMessageInPages(
          messageId,
          data.pages
        );
        if (messageIndex === -1 && pageIndex === -1) {
          return;
        }

        const originalMessage = data.pages[pageIndex][messageIndex];
        const jsonMessage = originalMessage.jsonMessage;

        if (!jsonMessage) return;

        switch (jsonMessage.type) {
          case 'media':
          case 'mediaReply':
          case 'text':
          case 'textReply': {
            const userDetails = queryClient.getQueryData<UserProfile>(
              QueryKeyGenerator.SelfUser()
            );

            const updatedJsonMessage = {
              ...jsonMessage,
              reactions: [
                ...(jsonMessage.reactions || []),
                {
                  reactionId: localReactionId,
                  reactedAt: Date.now(),
                  reaction,
                  sender: userDetails?.userId ?? -1,
                },
              ],
            };

            const updatedMessage = {
              ...originalMessage,
              jsonMessage: updatedJsonMessage,
            };

            const updatedPages = updateMessageInPages(
              updatedMessage,
              data.pages
            );

            return { ...data, pages: updatedPages };
          }
        }

        return;
      });

      if (onMutate) {
        onMutate({ chatRoomId, messageId, reaction });
      }

      return localReactionId;
    },
    onError: (error, { chatRoomId, messageId, reaction }, localReactionId) => {
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      queryClient.setQueryData<InfiniteData<Message[]>>(query, (data) => {
        if (!data) {
          return;
        }

        // Find message and return the same data in case message isn't found.
        const { messageIndex, pageIndex } = findMessageInPages(
          messageId,
          data.pages
        );
        if (messageIndex === -1 && pageIndex === -1) {
          return;
        }

        const messageToRevert = data.pages[pageIndex][messageIndex];
        switch (messageToRevert.type) {
          case 'media':
          case 'mediaReply':
          case 'text':
          case 'textReply': {
            messageToRevert.reactions = messageToRevert.reactions.filter(
              (reactionData) => {
                return reactionData.reactionId !== localReactionId;
              }
            );

            const updatedPages = updateMessageInPages(
              messageToRevert,
              data.pages
            );

            return { ...data, pages: updatedPages };
          }
        }

        return;
      });

      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, { chatRoomId, messageId, reaction }, localReactionId);
      }
    },
    ...options,
  });

  return reactToMessageMutation;
};

export default useReactToMessageMutation;
