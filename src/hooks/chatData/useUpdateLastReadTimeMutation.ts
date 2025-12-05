import firestore from '@react-native-firebase/firestore';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useRef } from 'react';

import { useAuth } from '../auth';

import { useUserDetailsQuery } from '../userDetails';

import { Logger } from '@utils';

import type { ChatRoom } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MutationArgs = {
  chatRoomId: ChatRoom['chatRoomId'];
  isCustomerSupport: boolean;
  chatroomName?: string;
};
type Options = Omit<
  UseMutationOptions<void, unknown, MutationArgs, void>,
  'mutationFn'
>;

const useUpdateLastReadTimeMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const isProcessingRef = useRef(false);

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, isCustomerSupport, chatroomName }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (isProcessingRef.current) {
        return;
      }

      isProcessingRef.current = true;

      try {
        const chatRoomQuery = isCustomerSupport
          ? firestore()
              .collection(chatroomName || 'support-chatrooms_v2')
              .doc(chatRoomId)
          : firestore()
              .collection(chatroomName || 'chatrooms_v2')
              .doc(chatRoomId);

        await firestore().runTransaction(async (transaction) => {
          const roomSnap = await transaction.get(chatRoomQuery);

          const roomData = roomSnap.data();
          if (!roomData) {
            throw new Error(
              'Last read time: failed to query chatroom from Firestore.'
            );
          }

          const users = Array.isArray(roomData.users)
            ? [...roomData.users]
            : [];
          const userIndex = users.findIndex((u) => u.user_id === userId);
          if (userIndex === -1) {
            throw new Error(
              `Failed to update last read time: user not found in chatroom. ${chatRoomId}`
            );
          }

          const updatedUser = {
            ...users[userIndex],
            last_read_time: Date.now(),
          };
          users[userIndex] = updatedUser;

          transaction.update(chatRoomQuery, { users });
          return;
        });
      } finally {
        isProcessingRef.current = false;
      }
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async ({ chatRoomId, isCustomerSupport }) => {
      //   const queryKey = QueryKeyGenerator.ChatRoomList(chatRoomType, 'nonEmpty');
      //   await archiveChatroomInDB({
      //     archive: chatRoomType !== 'archived',
      //     chatroomId: chatRoomId,
      //     database,
      //   });
      //   let deletedChatRoom: ChatRoom | null = null;
      //   queryClient.setQueryData<ChatRoom[]>(queryKey, (chatRoomList) => {
      //     const filteredChatRooms = chatRoomList?.filter((chatRoom) => {
      //       const isNotTargetChatRoom = chatRoom.chatRoomId !== chatRoomId;

      //       if (!isNotTargetChatRoom) {
      //         deletedChatRoom = chatRoom;
      //       }

      //       return isNotTargetChatRoom;
      //     });

      //     if (chatRoomList?.length !== filteredChatRooms?.length) {
      //       writeChatroomsToDb({
      //         database,
      //         chatrooms: filteredChatRooms ?? [],
      //         chatListType: chatRoomType,
      //         queryType: 'nonEmpty',
      //         userId: userId,
      //       });

      //       return filteredChatRooms;
      //     }
      //   });

      if (onMutate) {
        onMutate({ chatRoomId, isCustomerSupport });
      }
    },
    onError: (error, args, deletedChatRoom) => {
      // if (deletedChatRoom) {
      //   const queryKey = QueryKeyGenerator.ChatRoomList(
      //     args.chatRoomType,
      //     'nonEmpty'
      //   );
      //   queryClient.setQueryData<ChatRoom[]>(queryKey, (chatRoomList) => {
      //     if (chatRoomList) {
      //       const originalChatList = reorderChatRoom(
      //         deletedChatRoom!,
      //         chatRoomList
      //       );
      //       return originalChatList;
      //     }
      //   });
      // }

      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, args, deletedChatRoom);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useUpdateLastReadTimeMutation;
