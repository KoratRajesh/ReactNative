import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { Logger } from '@utils';

import ignoreSuspiciousPrompt from '@api/v1/chat/ignoreSuspiciousPrompt';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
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
