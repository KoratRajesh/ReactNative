import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import type { ChatRoom } from '@types';
import firestore from '@react-native-firebase/firestore';
import { reorderChatRoom } from './utils';
import { sortChatRoomList } from './useChatListQuery';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { useUserDetailsQuery } from '../userDetails';

type MutationArgs = {
  chatRoomId: ChatRoom['chatRoomId'];
  chatRoomType: 'archived' | 'matchesAndOutreach' | 'friends';
  chatType: 'nonEmpty' | 'empty' | 'both';
  chatroomOriginalType?:
    | 'CUSTOMER_SUPPORT'
    | 'FRIEND'
    | 'GOLDEN_MATCH'
    | 'MATCH'
    | 'OUTREACH'
    | 'EXTERNAL'
    | 'REWARDS';
  chatroomOriginalStatus?: 'empty' | 'nonEmpty';
};
type Options = Omit<
  UseMutationOptions<void, unknown, MutationArgs, ChatRoom | null>,
  'mutationFn'
>;

const useArchiveChatRoomMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, chatRoomType }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const chatRoomQuery = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId);
      const roomDataDoc = await chatRoomQuery.get();

      const roomData = roomDataDoc.data();
      if (!roomData) {
        throw new Error(
          'Archive chatroom: failed to query chatroom from Firestore.'
        );
      }

      if (chatRoomType === 'archived') {
        if ('archived' in roomData && Array.isArray(roomData['archived'])) {
          const updatedArchivedIds = roomData['archived'].filter(
            (roomUserId: number) => roomUserId !== userId
          );

          chatRoomQuery.set({ archived: updatedArchivedIds }, { merge: true });
        }
      } else {
        if ('archived' in roomData && Array.isArray(roomData['archived'])) {
          if (!roomData['archived'].includes(userId)) {
            chatRoomQuery.set(
              {
                archived: [...roomData['archived'], userId],
              },
              { merge: true }
            );
          }
        } else {
          chatRoomQuery.set({ archived: [userId] }, { merge: true });
        }
      }
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async ({
      chatRoomId,
      chatRoomType,
      chatType,
      chatroomOriginalType,
      chatroomOriginalStatus,
    }) => {
      const queryKey = QueryKeyGenerator.ChatRoomList(chatRoomType, chatType);

      let deletedChatRoom: ChatRoom | null = null;
      queryClient.setQueryData<ChatRoom[]>(queryKey, (chatRoomList) => {
        const filteredChatRooms = chatRoomList?.filter((chatRoom) => {
          const isNotTargetChatRoom = chatRoom.chatRoomId !== chatRoomId;

          if (!isNotTargetChatRoom) {
            deletedChatRoom = chatRoom;
          }

          return isNotTargetChatRoom;
        });

        if (chatRoomList?.length !== filteredChatRooms?.length) {
          return filteredChatRooms;
        }
      });

      if (chatroomOriginalStatus && chatroomOriginalType) {
        const newQueryType =
          chatroomOriginalType === 'FRIEND' ? 'friends' : 'matchesAndOutreach';
        const newChatroomType = chatroomOriginalStatus;
        const newQueryKey = QueryKeyGenerator.ChatRoomList(
          newQueryType,
          newChatroomType
        );
        const newData = queryClient.getQueryData<ChatRoom[]>(newQueryKey);
        if (!newData || !deletedChatRoom) return;
        const chatroomList = [...newData, deletedChatRoom];
        const sortedChatRoomList = sortChatRoomList(chatroomList);
        queryClient.setQueryData(newQueryKey, sortedChatRoomList);
      }

      if (onMutate) {
        onMutate({ chatRoomId, chatRoomType, chatType });
      }

      return deletedChatRoom;
    },
    onError: (error, args, deletedChatRoom) => {
      if (deletedChatRoom) {
        const queryKey = QueryKeyGenerator.ChatRoomList(
          args.chatRoomType,
          'nonEmpty'
        );
        queryClient.setQueryData<ChatRoom[]>(queryKey, (chatRoomList) => {
          if (chatRoomList) {
            const originalChatList = reorderChatRoom(
              deletedChatRoom!,
              chatRoomList
            );
            return originalChatList;
          }
        });
      }

      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, args, deletedChatRoom);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useArchiveChatRoomMutation;
