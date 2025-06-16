import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { Logger } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '../auth';
import { useUserDetailsQuery } from '../userDetails';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type Options = Omit<
  UseMutationOptions<void, unknown, null, void>,
  'mutationFn'
>;

const useNotificationCenterLastReadMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const lastReadMutation = useMutation({
    mutationFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const chatRoomQuery = firestore()
        .collection('notification_centre_v2')
        .doc(`${userId}`);
      const roomDataDoc = await chatRoomQuery.get();

      const roomData = roomDataDoc.data();
      if (!roomData) {
        throw new Error(
          'Last read time: failed to query chatroom from Firestore.'
        );
      }

      chatRoomQuery.set({ last_read_time: Date.now() }, { merge: true });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async () => {
      if (onMutate) {
        onMutate(null);
      }
    },
    onError: (error, args) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, args);
      }
    },
    ...options,
  });

  return lastReadMutation;
};

export default useNotificationCenterLastReadMutation;
