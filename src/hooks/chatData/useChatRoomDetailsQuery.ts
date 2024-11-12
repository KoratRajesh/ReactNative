import type { ChatRoom, ChatRoomRaw, CustomerSupportChatRoom } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import firestore from '@react-native-firebase/firestore';
import { transformRawChatRoom } from './utils';
import { useEffect } from 'react';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../auth';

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
  const queryClient = useQueryClient();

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

      const chatRoomRaw = snapshot.data() as ChatRoomRaw;
      if (!chatRoomRaw) return;

      switch (chatRoomRaw.doc_type) {
        case 'BFF_MATCH':
          return transformRawChatRoom(chatRoomRaw, 'FRIEND');
        case 'GOLDEN_MATCH':
          return transformRawChatRoom(chatRoomRaw, 'GOLDEN_MATCH');
        case 'MATCH':
          return transformRawChatRoom(chatRoomRaw, 'MATCH');
        case 'OUTREACH':
          return transformRawChatRoom(chatRoomRaw, 'OUTREACH');
        case 'EXTERNAL':
          return transformRawChatRoom(chatRoomRaw, 'EXTERNAL');
        case 'REWARDS':
          return transformRawChatRoom(chatRoomRaw, 'REWARDS');
      }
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
    const snapshot = firestore().collection('chatrooms_v2').doc(roomId);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const chatRoomRaw = doc.data() as ChatRoomRaw;
      if (!chatRoomRaw) return;
      let newData = null as ChatRoom | null;
      switch (chatRoomRaw.doc_type) {
        case 'BFF_MATCH':
          newData = transformRawChatRoom(chatRoomRaw, 'FRIEND');
          break;
        case 'GOLDEN_MATCH':
          newData = transformRawChatRoom(chatRoomRaw, 'GOLDEN_MATCH');
          break;
        case 'MATCH':
          newData = transformRawChatRoom(chatRoomRaw, 'MATCH');
          break;
        case 'OUTREACH':
          newData = transformRawChatRoom(chatRoomRaw, 'OUTREACH');
          break;
        case 'REWARDS':
          newData = transformRawChatRoom(chatRoomRaw, 'REWARDS');
      }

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

export default useChatRoomDetailsQuery;
