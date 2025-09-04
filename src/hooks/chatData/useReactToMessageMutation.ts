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

import { addOrUpdateMessageToRealm } from '@db';
import { sendReaction } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';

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
  const realm = useRealm();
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

        const messageToUpdate = { ...data.pages[pageIndex][messageIndex] };
        switch (messageToUpdate.type) {
          case 'media':
          case 'mediaReply':
          case 'text':
          case 'textReply': {
            const userDetails = queryClient.getQueryData<UserProfile>(
              QueryKeyGenerator.SelfUser()
            );
            messageToUpdate.reactions = [
              ...messageToUpdate.reactions,
              {
                reactionId: localReactionId,
                reactedAt: Date.now(),
                reaction,
                sender: userDetails?.userId ?? -1,
              },
            ];
            console.log(
              '🚀 Optimistic update - reactions count:',
              messageToUpdate.reactions.length
            );
            // messageToUpdate.updatedAt = messageToUpdate.updatedAt - 1;
            const updatedPages = updateMessageInPages(
              messageToUpdate,
              data.pages
            );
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
    onSuccess: (data, { chatRoomId }) => {
      console.log(
        '🎉 Reaction success - invalidating queries for:',
        chatRoomId
      );

      // Force refresh by invalidating the query completely
      const query = QueryKeyGenerator.ChatMessages(chatRoomId);
      queryClient.invalidateQueries({ queryKey: query });

      console.log('🔄 Query invalidated, should trigger re-fetch');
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
