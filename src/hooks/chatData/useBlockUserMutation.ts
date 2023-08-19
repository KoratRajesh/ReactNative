import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useDatabase, useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { blockAndReportUser } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';

import { removeChatroomFromDb } from './useChatListQuery';
import { ChatRoom } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type BlockUserApi = typeof blockAndReportUser;
type ApiParams = Parameters<BlockUserApi>[0];
type ApiReturnType = ReturnType<BlockUserApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    MutationArgs & {
      chatroomId?: string;
      chatroomType?: 'archived' | 'matchesAndOutreach' | 'friends';
      roomType?: 'empty' | 'nonEmpty';
    },
    boolean
  >,
  'mutationFn'
>;

const useBlockUserMutation = ({
  onError,
  onMutate,
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const database = useDatabase();
  const chatMessageMutation = useMutation({
    mutationFn: ({ isReport, reportReason, reportedFromFlow, userId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return blockAndReportUser({
        authToken,
        isReport,
        reportReason,
        reportedFromFlow,
        userId,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async (variables) => {
      if (
        variables.chatroomId &&
        variables.chatroomType &&
        variables.roomType
      ) {
        await removeChatroomFromDb({
          database,
          chatroomId: variables.chatroomId,
        });

        queryClient.setQueryData<ChatRoom[]>(
          QueryKeyGenerator.ChatRoomList(
            variables.chatroomType,
            variables.roomType
          ),
          (chatrooms) => {
            const filteredChatrooms = chatrooms?.filter(
              (chatroom) => chatroom.chatRoomId !== variables.chatroomId
            );
            return filteredChatrooms;
          }
        );
      }

      if (onMutate) {
        onMutate(variables);
      }

      return true;
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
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

export default useBlockUserMutation;
