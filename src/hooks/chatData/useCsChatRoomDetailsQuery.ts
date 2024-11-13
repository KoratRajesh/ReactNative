import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import firestore from '@react-native-firebase/firestore';
import Constants from 'expo-constants';

import { useSignInStatus } from '../auth';
// import { useQueryClient } from '@providers';

import { transformRawChatRoom } from './utils';
import { Logger, QueryKeyGenerator } from '@utils';

import type { ChatRoomRaw, CustomerSupportChatRoom } from '@types';
import { useEffect } from 'react';
import { useQueryClient } from '@providers';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type CustSupChatRoom = CustomerSupportChatRoom;

interface Options<TData>
  extends Omit<
    UseQueryOptions<CustSupChatRoom, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  roomId: string;
  select?: (data: CustSupChatRoom) => TData;
}

const useCsChatRoomDetailsQuery = <T = CustSupChatRoom>({
  roomId,
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const chatRoomDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.CsChatRoom(roomId),
    queryFn: async () => {
      const snapshot = await firestore()
        .collection('support-chatrooms_v2')
        .doc(roomId)
        .get();

      if (!snapshot) {
        throw new Error('No chatroom found');
      }

      const chatRoomRaw = snapshot.data() as ChatRoomRaw;

      if (!chatRoomRaw) return;

      return transformRawChatRoom(chatRoomRaw, 'CUSTOMER_SUPPORT');
    },
    enabled: isSignedIn && roomId.length > 0,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error(`Failed to fetch chat room details for ${roomId}`),
      });
    },
    // placeholderData: () => {
    //   const queriesData = queryClient.getQueriesData(
    //     QueryKeyGenerator.AllChatRoomList()
    //   );

    //   for (let queryIndex = 0; queryIndex < queriesData.length; queryIndex++) {
    //     const chatRoomList = queriesData[queryIndex][1] as ChatRoom[];
    //     for (let roomIndex = 0; roomIndex < chatRoomList.length; roomIndex++) {
    //       const room = chatRoomList[roomIndex];
    //       if (room.chatRoomId === roomId) {
    //         return room;
    //       }
    //     }
    //   }
    // },
    ...options,
  });
  useEffect(() => {
    const snapshot = firestore().collection('support-chatrooms_v2').doc(roomId);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const chatRoomRaw = doc.data() as ChatRoomRaw;
      console.log({ chatRoomRaw });
      if (!chatRoomRaw) return;
      const newData = transformRawChatRoom(chatRoomRaw, 'CUSTOMER_SUPPORT');
      console.log({ newData });
      if (newData) {
        queryClient.setQueryData(QueryKeyGenerator.ChatRoom(roomId), newData);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [queryClient, roomId]);

  return chatRoomDetailsQuery;
};

export default useCsChatRoomDetailsQuery;
