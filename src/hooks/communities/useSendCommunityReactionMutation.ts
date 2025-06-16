import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { Reaction } from '@types';
import { sendReactionForCommunityMessage } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { useUserDetailsQuery } from '@hooks/userDetails';

type SendReaction = typeof sendReactionForCommunityMessage;
type ApiParams = Parameters<SendReaction>[0];
type ApiReturnType = ReturnType<SendReaction>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken' | 'senderMeta'>;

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
      profilePhotoUrl: data.userMedia[0]?.photoUrl,
      handleName: data.communityHandleName,
      userId: data.userId,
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
    onMutate: async ({
      chatroomId,
      messageId,
      reaction,
      reactionId,
      chatroomIdentifier,
    }) => {
      const query = QueryKeyGenerator.CommunityMessageReactions(
        chatroomId,
        messageId
      );

      queryClient.setQueryData(query, (data: Reaction[]) => {
        if (!data)
          return [
            {
              reactedAt: Date.now(),
              reaction: reaction,
              reactionId,
              sender: senderMeta?.userId,
            },
          ];
        return [
          ...data,
          {
            reactedAt: Date.now(),
            reaction: reaction,
            reactionId,
            sender: senderMeta?.userId,
          },
        ];
      });

      if (onMutate) {
        onMutate({
          chatroomId,
          messageId,
          reaction,
          reactionId,
          chatroomIdentifier,
        });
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
