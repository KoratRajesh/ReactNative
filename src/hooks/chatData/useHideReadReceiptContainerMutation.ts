import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import firestore from '@react-native-firebase/firestore';

import { useAuth } from '../auth';

import { useUserDetailsQuery } from '../userDetails';

import type { ChatRoom } from '@types';
import { logMessage } from '@embrace-io/react-native';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MutationArgs = {
  chatRoomId: ChatRoom['chatRoomId'];
};
type Options = Omit<
  UseMutationOptions<void, unknown, MutationArgs, ChatRoom | null>,
  'mutationFn'
>;

const useHideReadReceiptContainerMutation = ({ ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId }) => {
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
          'Hide read receipt container: failed to query chatroom from Firestore.'
        );
      } else {
        if (
          'shown_read_receipt_prompt' in roomData &&
          Array.isArray(roomData['shown_read_receipt_prompt'])
        ) {
          if (!roomData['shown_read_receipt_prompt'].includes(userId)) {
            chatRoomQuery.set(
              {
                shown_read_receipt_prompt: [
                  ...roomData['shown_read_receipt_prompt'],
                  userId,
                ],
              },
              { merge: true }
            );
          }
        } else {
          chatRoomQuery.set(
            { shown_read_receipt_prompt: [userId] },
            { merge: true }
          );
        }
      }
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onError: (e: Error) => {
      logMessage(e.toString(), 'error');
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useHideReadReceiptContainerMutation;
