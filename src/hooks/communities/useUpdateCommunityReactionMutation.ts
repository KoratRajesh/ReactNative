import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { updateReactionForCommunityMessage } from '@api';
import { useUserDetailsQuery } from '@hooks/userDetails';
import { useQueryClient } from '@providers';
import { Reaction } from '@types';
import { useAuth } from '../auth';

type UpdateReaction = typeof updateReactionForCommunityMessage;
type ApiParams = Parameters<UpdateReaction>[0];
type ApiReturnType = ReturnType<UpdateReaction>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useUpdateCommunityReactionMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const { data: senderMeta } = useUserDetailsQuery({
    select: (data) => ({
      profilePhotoUrl: data.userMedia[0]?.photoUrl,
      handleName: data.communityHandleName ?? '',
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
      if (!authToken || !senderMeta) {
        throw new Error('User not authenticated!');
      }

      return await updateReactionForCommunityMessage({
        authToken,
        chatroomId,
        chatroomIdentifier,
        messageId,
        reaction,
        reactionId,
        senderMeta,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      const query = QueryKeyGenerator.CommunityMessageReactions(
        variables.chatroomId,
        variables.messageId
      );
      queryClient.setQueryData(query, (oldData: Reaction[] | undefined) => {
        if (!oldData) return [];

        return oldData.map((reaction) =>
          reaction.reactionId === variables.reactionId
            ? { ...reaction, reaction: variables.reaction }
            : reaction
        );
      });

      if (onMutate) {
        onMutate(variables);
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

export default useUpdateCommunityReactionMutation;
