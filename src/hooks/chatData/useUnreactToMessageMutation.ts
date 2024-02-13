import {
  InfiniteData,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useDatabase, useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { deleteReaction } from '@api';
import { findMessageInPages, updateMessageInPages } from './utils';
import { Logger, QueryKeyGenerator } from '@utils';

import type { Message, Reaction } from '@types';
import { addMessageToDB } from './useChatListQuery';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
  const database = useDatabase();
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
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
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

            messageToUpdate.updatedAt = messageToUpdate.updatedAt - 1;
            addMessageToDB({
              chatroomId: chatRoomId,
              database,
              message: messageToUpdate,
              messagesRef: null,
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
