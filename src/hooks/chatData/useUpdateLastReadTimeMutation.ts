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
  otherUserId?: number;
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

  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      firstName: data.firstName,
      profilePhotoUrl: data.profilePhotoUrl,
    }),
    notifyOnChangeProps: ['data'],
  });

  const chatMessageMutation = useMutation({
    mutationFn: async ({
      chatRoomId,
      isCustomerSupport,
      chatroomName,
      otherUserId,
    }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (!userDetails) {
        return;
      }

      const { userId, firstName, profilePhotoUrl } = userDetails;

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

        // Check if we need to update lastReadInfo (only for non-customer support)
        let shouldUpdateLastReadInfo: boolean = false;

        if (!isCustomerSupport && otherUserId) {
          const lastReadMessageRef = chatRoomQuery
            .collection('chats')
            .doc(`last_read_info_${userId}`);

          const existingLastReadInfoSnap = await lastReadMessageRef.get();
          const existingLastReadInfo = existingLastReadInfoSnap.data();

          if (!existingLastReadInfo) {
            shouldUpdateLastReadInfo = true;
          } else {
            const existingCreatedAt = existingLastReadInfo.created_at || 0;

            try {
              const lastMessageSnap = await chatRoomQuery
                .collection('chats')
                .where('sender', '==', otherUserId)
                .orderBy('created_at', 'desc')
                .limit(1)
                .get();
              const lastMessageOfOtherUser = lastMessageSnap.docs[0]?.data();
              const msgCreatedAt =
                'created_at' in lastMessageOfOtherUser
                  ? (lastMessageOfOtherUser.created_at as number)
                  : 0;
              const msgIsDeleted =
                'is_deleted' in lastMessageOfOtherUser
                  ? (lastMessageOfOtherUser.is_deleted as boolean)
                  : false;
              shouldUpdateLastReadInfo =
                msgCreatedAt > existingCreatedAt && !msgIsDeleted;
              console.log(
                '>>shouldUpdateLastReadtime',
                shouldUpdateLastReadInfo,
                lastMessageOfOtherUser,
                chatRoomId,
                otherUserId,
                existingLastReadInfo
              );
            } catch (error) {
              console.log('>>err', error);
            }
          }
        }

        // Update last_read_time in transaction
        let lastReadTime: number = 0;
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

          lastReadTime = Date.now();
          const updatedUser = {
            ...users[userIndex],
            last_read_time: lastReadTime,
          };
          users[userIndex] = updatedUser;

          transaction.update(chatRoomQuery, { users });

          return;
        });

        // Update lastReadInfo outside transaction
        if (!isCustomerSupport && shouldUpdateLastReadInfo) {
          const lastReadMessageRef = chatRoomQuery
            .collection('chats')
            .doc(`last_read_info_${userId}`);

          await lastReadMessageRef.set(
            {
              type: 'last_read_info',
              first_name: firstName,
              profile_pic_data: profilePhotoUrl,
              user_id: userId,
              created_at: lastReadTime,
              updated_at: lastReadTime,
              sender: null,
              text: null,
              message_id: `last_read_info_${userId}`,
              is_deleted: false,
            },
            { merge: true }
          );
        }
      } finally {
        isProcessingRef.current = false;
      }
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async ({ chatRoomId, isCustomerSupport }) => {
      if (onMutate) {
        onMutate({ chatRoomId, isCustomerSupport });
      }
    },
    onError: (error, args, deletedChatRoom) => {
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
