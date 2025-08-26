import { createChatRoom } from '@api';
import { CreateGenieChatRoomParams } from '@api/v1/chat/send/types';
import { useAuth } from '@hooks';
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
import firestore from '@react-native-firebase/firestore';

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
  const queryClient = useQueryClient();

  const createChatRoomMutation = useMutation({
    mutationFn: async ({ matchChatRoomId }: MutationArgs) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      // Check if chat room already exists in Firestore
      try {
        const chatRoomSnapshot = await firestore()
          .collection('genie-chatrooms')
          .doc(matchChatRoomId)
          .get();

        if (chatRoomSnapshot.exists()) {
          // Chat room already exists, return existing data
          const existingData = chatRoomSnapshot.data();
          return {
            chatroom_id: matchChatRoomId,
            ...existingData,
          };
        }
      } catch (error) {
        console.error('Error checking existing chat room:', error);
      }

      // Create new chat room
      console.log(`Creating new genie chat room with ID: ${matchChatRoomId}`);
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
