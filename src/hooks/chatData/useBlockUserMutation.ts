import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { ChatRoom } from '@types';
import { blockAndReportUser } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import useReactToMatchMutation from '../matchData/useReactToMatchMutation';
type BlockUserApi = typeof blockAndReportUser;
type ApiParams = Parameters<BlockUserApi>[0];
type ApiReturnType = ReturnType<BlockUserApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'> & {
  isVerified?: boolean;
};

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
  const { updatePendingMatches, updateSchmoozedYouData } =
    useReactToMatchMutation({});

  const chatMessageMutation = useMutation({
    mutationFn: async (payload) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await blockAndReportUser({
        authToken,
        ...payload,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      if (
        variables.reportedFromFlow === 'match' ||
        variables.reportedFromFlow === 'scm_you_match'
      ) {
        updatePendingMatches(variables.userId);
        updateSchmoozedYouData(variables.userId, variables.isVerified ?? false);
      }
      if (
        variables.chatroomId &&
        variables.chatroomType &&
        variables.roomType
      ) {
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
