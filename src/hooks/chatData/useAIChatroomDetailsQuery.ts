import type { ChatRoom, CustomerSupportChatRoom } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import firestore from '@react-native-firebase/firestore';
import { transformAIRawChatroom } from './utils';
import { useEffect } from 'react';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../auth';

// import { useQueryClient } from '@providers';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type AIChatroom = Omit<
  Exclude<ChatRoom, CustomerSupportChatRoom>,
  'type'
> & {
  currentConversationId: string;
  botType: string;
  isGiftEnabled: boolean;
  lastMessageSender?: number;
  paywallDetails?: {
    status: string;
    skuIds: string[];
  };
};

interface Options<TData>
  extends Omit<
    UseQueryOptions<AIChatroom, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  roomId: string;
  select?: (data: AIChatroom) => TData;
}

const useAIChatRoomDetailsQuery = <T = AIChatroom>({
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
        .collection('ai-chatrooms')
        .doc(roomId)
        .get();

      if (!snapshot) {
        throw new Error('No chatroom found');
      }

      const chatRoomRaw = snapshot.data();
      if (!chatRoomRaw) return {};

      return transformAIRawChatroom(chatRoomRaw);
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
    const snapshot = firestore().collection('ai-chatrooms').doc(roomId);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const chatRoomRaw = doc.data();
      if (!chatRoomRaw) return;
      const newData = transformAIRawChatroom(chatRoomRaw);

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

export default useAIChatRoomDetailsQuery;
