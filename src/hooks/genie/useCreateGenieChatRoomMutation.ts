import { createChatRoom } from '@api';
import { CreateGenieChatRoomParams } from '@api/v1/chat/send/types';
import { useAuth, useUserDetailsQuery } from '@hooks';
import firestore from '@react-native-firebase/firestore';
import {
  UseMutationOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import {
  retryCondition,
  retryDelayCondition,
} from '@utils/networkErrorMapping';

type MutationArgs = {
  matchChatRoomId: string;
};

type CreateChatRoomAPI = typeof createChatRoom;
type ApiReturnType = ReturnType<CreateChatRoomAPI>;
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

export default function useCreateGenieChatRoomMutation({
  onError,
  onSuccess,
  ...options
}: Options = {}) {
  const authToken = useAuth((auth) => auth.token);
  const { data: userData } = useUserDetailsQuery();
  const queryClient = useQueryClient();
  const createChatRoomMutation = useMutation({
    mutationFn: async ({ matchChatRoomId }: MutationArgs) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      try {
        const chatRoomQuery = await firestore()
          .collection('genie-chatrooms')
          .where('match_chatroom_id', '==', matchChatRoomId)
          .where('user_id', '==', userData?.userId)
          .get();
        if (
          chatRoomQuery &&
          chatRoomQuery.docs &&
          chatRoomQuery.docs.length > 0
        ) {
          return {
            chatroom_id: chatRoomQuery.docs[0]?.id,
          };
        }
      } catch (error) {
        console.error('Error checking existing chat room:', error);
      }

      const payload: CreateGenieChatRoomParams = {
        matchChatRoomId,
      };

      const result = await createChatRoom(payload);

      return result;
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onSuccess: (data, variables, context) => {
      // Invalidate relevant queries to refetch data
      const { matchChatRoomId } = variables;

      // Invalidate genie messages query for this chat room
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.GenieChatMessages(matchChatRoomId),
      });

      onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context) => {
      console.error('Error creating genie chat room:', error);
      onError?.(error, variables, context);
    },
    ...options,
  });

  return createChatRoomMutation;
}
