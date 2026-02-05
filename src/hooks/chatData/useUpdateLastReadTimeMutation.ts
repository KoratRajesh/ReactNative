import firestore from '@react-native-firebase/firestore';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useRef } from 'react';

import { useAuth } from '../auth';

import { useUserDetailsQuery } from '../userDetails';

import { Logger } from '@utils';

import type { ChatRoom } from '@types';
import * as Crypto from 'expo-crypto';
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

  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      firstName: data.firstName,
      profilePhotoUrl: data.profilePhotoUrl,
    }),
    notifyOnChangeProps: ['data'],
  });

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, isCustomerSupport, chatroomName }) => {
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
        let shouldUpdateLastReadInfo = false;
        let existingMessageId: string | undefined;

        if (!isCustomerSupport) {
          const lastReadMessageRef = chatRoomQuery
            .collection('chats')
            .doc(`last_read_info_${userId}`);

          const existingLastReadInfoSnap = await lastReadMessageRef.get();
          const existingLastReadInfo = existingLastReadInfoSnap.data();
          existingMessageId = existingLastReadInfo?.message_id;

          if (!existingLastReadInfo) {
            shouldUpdateLastReadInfo = true;
          } else {
            const existingCreatedAt = existingLastReadInfo.created_at || 0;

            // Simplified query to avoid composite index requirement
            const newMessagesSnap = await chatRoomQuery
              .collection('chats')
              .where('created_at', '>', existingCreatedAt)
              .where('is_deleted', '==', false)
              .limit(10)
              .get();

            // Filter for messages from other user
            const messagesFromOtherUser = newMessagesSnap.docs.filter((doc) => {
              const data = doc.data();
              return data.sender && data.sender !== userId;
            });

            shouldUpdateLastReadInfo = messagesFromOtherUser.length > 0;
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
              message_id: existingMessageId || Crypto.randomUUID(),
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
