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
import { Message, UserProfile } from '@types';
import {
  findMessageInPages,
  updateMessageInPages,
} from '@hooks/chatData/utils';

import { sendReactionForCommunityMessage } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { useUserDetailsQuery } from '@hooks/userDetails';

type SendReaction = typeof sendReactionForCommunityMessage;
type ApiParams = Parameters<SendReaction>[0];
type ApiReturnType = ReturnType<SendReaction>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useSendCommunityReactionMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const { data: senderMeta } = useUserDetailsQuery({
    select: (data) => ({
      profilePhotoUrl: data.userMedia[0].photoUrl,
      handleName: data.communityHandleName,
    }),
  });
  const chatMessageMutation = useMutation({
    mutationFn: async ({
      chatroomId,
      messageId,
      reaction,
      reactionId,
      chatroomIdentifier,
    }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await sendReactionForCommunityMessage({
        authToken,
        chatroomId,
        messageId,
        reaction,
        reactionId,
        chatroomIdentifier,
        senderMeta,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({ chatroomId, messageId, reaction, reactionId }) => {
      const query = QueryKeyGenerator.CommunityChatMessages(chatroomId);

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
                reactionId,
                reactedAt: Date.now(),
                reaction,
                sender: userDetails?.userId ?? -1,
              },
            ];
            // messageToUpdate.updatedAt = messageToUpdate.updatedAt - 1;
            const updatedPages = updateMessageInPages(
              messageToUpdate,
              data.pages
            );

            return { ...data, pages: updatedPages };
          }
        }

        return;
      });

      if (onMutate) {
        onMutate({ chatroomId, messageId, reaction, reactionId });
      }

      return { success: true };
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

export default useSendCommunityReactionMutation;
