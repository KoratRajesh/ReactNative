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
} from './utils';
import { transformRawChatRoom } from '../utils';

import type {
  AllChatroomQueryResult,
  AllQueryArgs,
  FriendsQueryArgs,
  FriendsQueryResult,
  MnOChatRoom,
  MnOQueryArgs,
  MnOQueryResult,
} from './types';
import type { ChatRoomRaw, FriendChatRoom } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

function useChatListQuery(args: FriendsQueryArgs): FriendsQueryResult;
function useChatListQuery(args: MnOQueryArgs): MnOQueryResult;
function useChatListQuery(args: AllQueryArgs): AllChatroomQueryResult;
function useChatListQuery({ chatListType, onError, chatRoomType, ...options }) {
  const { isSignedIn } = useSignInStatus();
  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatRoomTypeValue = chatRoomType ?? 'both';

  /**
   * Reads data from Firebase only once and caches it. Change listener to it is created
   * inside useEffect.
   *
   * TODO: Reduce stale time and cache time when storage layer is added.
   */
  const chatListQuery = useQuery({
    queryKey: QueryKeyGenerator.ChatRoomList(chatListType, chatRoomTypeValue),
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

  /**
   * Attaches listener to Firestore changes and updates the query cache. All components
   * consuming the query will be re-rendered on cache update.
   */
  const queryClient = useQueryClient();
  useEffect(() => {
    if (isSignedIn && userId) {
      const firestoreQuery = createFirestoreQuery({
        chatListType,
        userId,
        chatRoomType: chatRoomTypeValue,
      });

      /**
       * Takes existing chatrooms from current cache and updates them:
       *
       * 1. When last message is updated: The chatroom data for that particular chatroom
       *    is parsed and is re-inserted into the existing list of parsed chatrooms
       *    without re-creating new objects for other chatrooms.
       */
      const unsubscribe = firestoreQuery.onSnapshot((snapshot) => {
        const queryKey = QueryKeyGenerator.ChatRoomList(
          chatListType,
          chatRoomTypeValue
        );
        const currentList = queryClient.getQueryData<
          FriendsQueryResult['data'] | MnOQueryResult['data']
        >(queryKey);

        if (!currentList) {
          return;
        }

        // TODO: Handle cases of archived/deleted chatrooms.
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
  }, [chatListType, chatRoomTypeValue, isSignedIn, queryClient, userId]);

  return chatListQuery;
}

export default useChatListQuery;
