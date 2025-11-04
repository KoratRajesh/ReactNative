import firestore from '@react-native-firebase/firestore';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { useUserDetailsQuery } from '../userDetails';

import { Logger } from '@utils';

import type { ChatRoom } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MutationArgs = {
  chatRoomId: ChatRoom['chatRoomId'];
  isCustomerSupport: boolean;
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

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, isCustomerSupport }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const chatRoomQuery = isCustomerSupport
        ? firestore().collection('support-chatrooms_v2').doc(chatRoomId)
        : firestore().collection('chatrooms_v2').doc(chatRoomId);
      await firestore().runTransaction(async (tx) => {
        const roomSnap = await tx.get(chatRoomQuery);

        const roomData = roomSnap.data();
        if (!roomData) {
          throw new Error(
            'Last read time: failed to query chatroom from Firestore.'
          );
        }

        const users = Array.isArray(roomData.users) ? [...roomData.users] : [];
        const userIndex = users.findIndex((u) => u.user_id === userId);
        if (userIndex === -1) {
          throw new Error(
            `Failed to update last read time: user not found in chatroom. ${chatRoomId}`
          );
        }

        const updatedUser = { ...users[userIndex], last_read_time: Date.now() };
        users[userIndex] = updatedUser;

        tx.update(chatRoomQuery, { users });
      });

      //   if (chatRoomType === 'archived') {
      //     if ('archived' in roomData && Array.isArray(roomData['archived'])) {
      //       await archiveChatroomInDB({
      //         archive: false,
      //         chatroomId: chatRoomId,
      //         database,
      //       });
      //       const updatedArchivedIds = roomData['archived'].filter(
      //         (roomUserId: number) => roomUserId !== userId
      //       );

      //       chatRoomQuery.set({ archived: updatedArchivedIds }, { merge: true });
      //     }
      //   } else {
      //     await archiveChatroomInDB({
      //       archive: true,
      //       chatroomId: chatRoomId,
      //       database,
      //     });
      //     if ('archived' in roomData && Array.isArray(roomData['archived'])) {
      //       if (!roomData['archived'].includes(userId)) {
      //         chatRoomQuery.set(
      //           {
      //             archived: [...roomData['archived'], userId],
      //           },
      //           { merge: true }
      //         );
      //       }
      //     } else {
      //       chatRoomQuery.set({ archived: [userId] }, { merge: true });
      //     }
      //   }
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
