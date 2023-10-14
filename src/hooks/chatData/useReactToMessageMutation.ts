import {
  InfiniteData,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useDatabase, useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { sendReaction } from '@api';
import { findMessageInPages, updateMessageInPages } from './utils';
import { Logger, QueryKeyGenerator } from '@utils';

import type { Message, UserProfile } from '@types';
import { addMessageToDB } from './useChatListQuery';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
  const database = useDatabase();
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
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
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
                reaction: '+1',
                sender: userDetails?.userId ?? -1,
              },
            ];
            messageToUpdate.updatedAt = messageToUpdate.updatedAt - 1;
            const updatedPages = updateMessageInPages(
              messageToUpdate,
              data.pages
            );
            addMessageToDB({
              database,
              chatroomId: chatRoomId,
              message: messageToUpdate,
              messagesRef: null,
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
            addMessageToDB({
              database,
              chatroomId: chatRoomId,
              message: messageToRevert,
              messagesRef: null,
            });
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
