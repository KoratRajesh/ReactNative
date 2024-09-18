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
import type { Message, Reaction } from '@types';
import { findMessageInPages, updateMessageInPages } from './utils';

import { addOrUpdateMessageToRealm } from '@db';
import { deleteReaction } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';

type DeleteReactionApi = typeof deleteReaction;
type ApiParams = Parameters<DeleteReactionApi>[0];
type ApiReturnType = ReturnType<DeleteReactionApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    MutationArgs,
    Reaction | null
  >,
  'mutationFn'
>;

const useUnreactToMessageMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const realm = useRealm();
  const unreactToMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, messageId, reactionId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return deleteReaction({
        authToken,
        chatRoomId,
        messageId,
        reactionId,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({ chatRoomId, messageId, reactionId }) => {
      let deletedReaction: Reaction | null = null;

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

        const messageToUpdate = { ...data.pages[pageIndex][messageIndex] };
        switch (messageToUpdate.type) {
          case 'media':
          case 'mediaReply':
          case 'text':
          case 'textReply': {
            messageToUpdate.reactions = messageToUpdate.reactions.filter(
              (reactionData) => {
                const isReactionToDelete =
                  reactionData.reactionId === reactionId;
                if (isReactionToDelete) {
                  deletedReaction = reactionData;
                }
                return !isReactionToDelete;
              }
            );

            const updatedPages = updateMessageInPages(
              messageToUpdate,
              data.pages
            );

            // messageToUpdate.updatedAt = messageToUpdate.updatedAt - 1;
            addOrUpdateMessageToRealm({
              realm,
              message: {
                chatMessage: JSON.stringify(messageToUpdate),
                chatroomId: chatRoomId,
                createdAt: messageToUpdate.createdAt,
                messageId: messageToUpdate.messageId,
                status: 'sent',
                type: messageToUpdate.type,
                updatedAt: messageToUpdate.updatedAt,
              },
            });
            return { ...data, pages: [...updatedPages] };
          }
        }

        return;
      });

      if (onMutate) {
        onMutate({ chatRoomId, messageId, reactionId });
      }

      return deletedReaction;
    },
    onError: (
      error,
      { chatRoomId, messageId, reactionId },
      deletedReaction
    ) => {
      if (deletedReaction) {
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

          const messageToRevert = { ...data.pages[pageIndex][messageIndex] };
          switch (messageToRevert.type) {
            case 'media':
            case 'mediaReply':
            case 'text':
            case 'textReply': {
              messageToRevert.reactions = [
                ...messageToRevert.reactions,
                deletedReaction,
              ];
              const updatedPages = updateMessageInPages(
                messageToRevert,
                data.pages
              );
              return { ...data, pages: updatedPages };
            }
          }

          return;
        });
      }

      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, { chatRoomId, messageId, reactionId }, deletedReaction);
      }
    },
    ...options,
  });

  return unreactToMessageMutation;
};

export default useUnreactToMessageMutation;
