import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import firestore from '@react-native-firebase/firestore';
import { useSignInStatus } from '../auth';
import { useUserDetailsQuery } from '@hooks/userDetails';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type QueryData = {
  userMessages: number;
  otherUserMessages: number;
};

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  roomId: string;
  otherUserId: string;
  select?: (data: QueryData) => TData;
}

const useGetChatroomStatusQuery = <T = QueryData>({
  roomId,
  otherUserId,
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const { data } = useUserDetailsQuery();
  const chatroomStatusQuery = useQuery({
    queryKey: QueryKeyGenerator.ChatRoom(roomId),
    queryFn: async () => {
      const userCount = await firestore()
        .collection('chatrooms_v2')
        .doc(roomId)
        .collection('chats')
        .where('sender', '==', data?.userId)
        .count()
        .get();

      const otherUserCount = await firestore()
        .collection('chatrooms_v2')
        .doc(roomId)
        .collection('chats')
        .where('sender', '==', otherUserId)
        .count()
        .get();

      return {
        otherUserMessages: otherUserCount.data().count,
        userMessages: userCount.data().count,
      };
    },
    enabled: isSignedIn,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error(`Failed to fetch chat room details for ${roomId}`),
      });
    },

    ...options,
  });

  return chatroomStatusQuery;
};

export default useGetChatroomStatusQuery;
