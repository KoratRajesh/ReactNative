import type { ChatRoom, CustomerSupportChatRoom } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import firestore from '@react-native-firebase/firestore';
import { useSignInStatus } from '../auth';
import { useChatRoomsV2Query } from '.';

// import { useQueryClient } from '@providers';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type NonCustSupChatRoom = Exclude<ChatRoom, CustomerSupportChatRoom>;

interface Options<TData>
  extends Omit<
    UseQueryOptions<NonCustSupChatRoom, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  roomId: string;
  select?: (data: NonCustSupChatRoom) => TData;
}

const useChatRoomDetailsQuery = <T = NonCustSupChatRoom>({
  roomId,
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const { data: chatroomsData } = useChatRoomsV2Query();
  const chatRoomDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.ChatRoom(roomId),
    queryFn: async () => {
      const snapshot = await firestore()
        .collection('chatrooms_v2')
        .doc(roomId)
        .get();

      if (!snapshot) {
        throw new Error('No chatroom found');
      }

      const chatRoomRaw = chatroomsData?.find(
        (chatRoom) => chatRoom.chatRoomId === roomId
      );

      return chatRoomRaw;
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

  return chatRoomDetailsQuery;
};

export default useChatRoomDetailsQuery;
