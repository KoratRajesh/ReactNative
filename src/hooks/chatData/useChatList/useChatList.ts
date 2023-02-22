import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useSignInStatus } from '../../auth';
import { useUserDetailsQuery } from '../../userDetails';
import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import {
  createFirestoreQuery,
  getParsedChatList,
  parseMnOChatRoom,
  reorderChatRoom,
  sortChatRoomList,
  transformRawChatRoom,
} from './utils';

import type {
  FriendsQueryArgs,
  FriendsQueryResult,
  MnOChatRoom,
  MnOQueryArgs,
  MnOQueryResult,
} from './types';
import { ChatRoomRaw, FriendChatRoom } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

function useChatList(args: FriendsQueryArgs): FriendsQueryResult;
function useChatList(args: MnOQueryArgs): MnOQueryResult;
function useChatList({ chatListType, onError, chatRoomType, ...options }) {
  const { isSignedIn } = useSignInStatus();
  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatRoomTypeValue = chatRoomType ?? 'both';
  const chatListQuery = useQuery({
    queryKey: QueryKeyGenerator.ChatList(chatListType, chatRoomTypeValue),
    queryFn: async () => {
      if (!userId) {
        throw new Error('Failed to obtain user ID');
      }

      const query = createFirestoreQuery({
        chatListType,
        userId,
        chatRoomType: chatRoomTypeValue,
      });

      const collectionSnapshot = await query.get();
      const chatRoomList = getParsedChatList(collectionSnapshot, chatListType);
      const sortedChatRoomList = sortChatRoomList(chatRoomList);

      return sortedChatRoomList;
    },
    enabled: isSignedIn && !!userId,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch chatrooms list', { cause: error }),
      });
    },
    ...options,
  });

  const queryClient = useQueryClient();
  useEffect(() => {
    if (userId) {
      const firestoreQuery = createFirestoreQuery({
        chatListType,
        userId,
        chatRoomType: chatRoomTypeValue,
      });

      const unsubscribe = firestoreQuery.onSnapshot((snapshot) => {
        const queryKey = QueryKeyGenerator.ChatList(
          chatListType,
          chatRoomTypeValue
        );
        const currentList = queryClient.getQueryData<
          FriendsQueryResult['data'] | MnOQueryResult['data']
        >(queryKey);

        if (!currentList) {
          return;
        }

        snapshot.docChanges().forEach((changedSnapshot) => {
          const updatedRoomRaw = changedSnapshot.doc.data() as ChatRoomRaw;
          if (chatListType === 'friends') {
            const updatedRoom = transformRawChatRoom(updatedRoomRaw, 'FRIEND');
            const reorderedList = reorderChatRoom(
              updatedRoom,
              currentList as FriendChatRoom[]
            );
            queryClient.setQueryData(queryKey, reorderedList);
          } else {
            const updatedRoom = parseMnOChatRoom(updatedRoomRaw);
            const reorderedList = reorderChatRoom(
              updatedRoom,
              currentList as MnOChatRoom[]
            );
            queryClient.setQueryData(queryKey, reorderedList);
          }
        });
      });

      return unsubscribe;
    }
  }, [chatListType, chatRoomTypeValue, queryClient, userId]);

  return chatListQuery;
}

export default useChatList;
