import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import ignoreSuspiciousPrompt from '@api/v1/chat/ignoreSuspiciousPrompt';
import { useAuth } from '../auth';

type IgnoreSuspiciousPrompt = typeof ignoreSuspiciousPrompt;
type ApiParams = Parameters<IgnoreSuspiciousPrompt>[0];
type ApiReturnType = ReturnType<IgnoreSuspiciousPrompt>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useIgnoreCatfishMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const chatMessageMutation = useMutation({
    mutationFn: ({ chatroomId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return ignoreSuspiciousPrompt({
        chatroomId,
        authToken,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      //   await removeChatroomFromDb({
      //     database,
      //     chatroomId: variables.chatroomId,
      //   });

      //   queryClient.setQueryData<ChatRoom[]>(
      //     QueryKeyGenerator.ChatRoomList(
      //       variables.chatroomType,
      //       variables.roomType
      //     ),
      //     (chatrooms) => {
      //       const filteredChatrooms = chatrooms?.filter(
      //         (chatroom) => chatroom.chatRoomId !== variables.chatroomId
      //       );
      //       return filteredChatrooms;
      //     }
      //   );

      if (onMutate) {
        onMutate(variables);
      }

      //   return true;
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

export default useIgnoreCatfishMutation;
