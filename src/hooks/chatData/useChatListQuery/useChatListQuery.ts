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
  removeChatroomFromDb,
  sortChatRoomList,
  writeChatroomsToDb,
} from './utils';
import { reorderChatRoom, transformRawChatRoom } from '../utils';

import type {
  ArchivedQueryArgs,
  ArchivedQueryResult,
  FriendsQueryArgs,
  FriendsQueryResult,
  MnOChatRoom,
  MnOQueryArgs,
  MnOQueryResult,
} from './types';
import type { ChatRoomRaw, FriendChatRoom } from '@types';
import { useDatabase } from '@providers/DatabaseProvider';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

function useChatListQuery(args: ArchivedQueryArgs): ArchivedQueryResult;
function useChatListQuery(args: FriendsQueryArgs): FriendsQueryResult;
function useChatListQuery(args: MnOQueryArgs): MnOQueryResult;
function useChatListQuery({
  chatListType,
  onError,
  chatRoomType,
  ...options
}: ArchivedQueryArgs | FriendsQueryArgs | MnOQueryArgs):
  | ArchivedQueryResult
  | FriendsQueryResult
  | MnOQueryResult {
  const { isSignedIn } = useSignInStatus();
  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatRoomTypeValue = chatRoomType ?? 'both';
  const database = useDatabase();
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
      const chatRoomList = getParsedChatList({
        chatRoomRawCollection: collectionSnapshot,
        listType: chatListType,
        getIsChatRoomArchived: (room) =>
          room.archived?.includes(userId) ?? false,
      });
      const sortedChatRoomList = sortChatRoomList(chatRoomList);
      console.log('sorted chatroom list');
      console.log('writing for', chatListType, chatRoomTypeValue);
      writeChatroomsToDb({
        database,
        chatrooms: sortedChatRoomList,
        chatListType: chatListType,
        queryType: chatRoomTypeValue,
        userId: userId,
      });
      return sortedChatRoomList;
    },
    // initialData: getInitialDataFromDB(
    //   database,
    //   chatListType,
    //   chatRoomTypeValue
    // ),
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
       * Listens to changes to individual chatroom (new additions or updates in existing
       * ones) and inserts/re-orders those chatrooms at the correct position in the list.
       *
       * @remarks
       * When an updated chatroom is received, a new object is re-created for that
       * particular chatroom for reasons related to immutability. No new object is created
       * for other chatrooms in the list. The new chatroom object replaces the old one and
       * is inserted at the correct position.
       */
      const unsubscribe = firestoreQuery.onSnapshot((snapshot) => {
        const queryKey = QueryKeyGenerator.ChatRoomList(
          chatListType,
          chatRoomTypeValue
        );
        console.log('snapshot received for', chatListType, chatRoomTypeValue);
        // TODO: Handle cases of archived/deleted chatrooms.
        snapshot.docChanges().forEach((changedSnapshot) => {
          const updatedRoomRaw = changedSnapshot.doc.data() as ChatRoomRaw;
          const isArchiveRoom =
            updatedRoomRaw.archived?.includes(userId) ?? false;

          if (changedSnapshot.type === 'removed') {
            removeChatroomFromDb({
              database,
              chatroomId: updatedRoomRaw.chatroom_id,
            });
            queryClient.setQueryData<Array<FriendChatRoom | MnOChatRoom>>(
              queryKey,
              (chatlist) => {
                return chatlist?.filter(
                  (chatroom) =>
                    chatroom.chatRoomId !== updatedRoomRaw.chatroom_id
                );
              }
            );
          } else {
            switch (chatListType) {
              case 'archived': {
                queryClient.setQueryData<Array<FriendChatRoom | MnOChatRoom>>(
                  queryKey,
                  (chatList) => {
                    if (!chatList) {
                      return;
                    }

                    const updatedRoom =
                      updatedRoomRaw.doc_type === 'BFF_MATCH'
                        ? transformRawChatRoom(updatedRoomRaw, 'FRIEND')
                        : parseMnOChatRoom(updatedRoomRaw);

                    const reorderedList = reorderChatRoom(
                      updatedRoom,
                      chatList
                    );

                    writeChatroomsToDb({
                      database,
                      chatrooms: reorderedList,
                      chatListType: chatListType,
                      queryType: chatRoomTypeValue,
                      userId: userId,
                    });

                    return reorderedList;
                  }
                );

                break;
              }
              case 'friends': {
                if (!isArchiveRoom) {
                  queryClient.setQueryData<FriendChatRoom[]>(
                    queryKey,
                    (chatList) => {
                      if (!chatList) {
                        return;
                      }

                      const updatedRoom = transformRawChatRoom(
                        updatedRoomRaw,
                        'FRIEND'
                      );

                      const reorderedList = reorderChatRoom(
                        updatedRoom,
                        chatList
                      );
                      writeChatroomsToDb({
                        database,
                        chatrooms: reorderedList,
                        chatListType: chatListType,
                        queryType: chatRoomTypeValue,
                        userId: userId,
                      });
                      return reorderedList;
                    }
                  );
                }

                break;
              }
              case 'matchesAndOutreach': {
                if (!isArchiveRoom) {
                  queryClient.setQueryData<MnOChatRoom[]>(
                    queryKey,
                    (chatList) => {
                      if (!chatList) {
                        return;
                      }

                      const updatedRoom = parseMnOChatRoom(updatedRoomRaw);
                      const reorderedList = reorderChatRoom(
                        updatedRoom,
                        chatList
                      );
                      writeChatroomsToDb({
                        database,
                        chatrooms: reorderedList,
                        chatListType: chatListType,
                        queryType: chatRoomTypeValue,
                        userId: userId,
                      });
                      return reorderedList;
                    }
                  );
                }

                break;
              }
            }
          }
        });
      });

      return unsubscribe;
    }
  }, [
    chatListType,
    chatRoomTypeValue,
    isSignedIn,
    queryClient,
    userId,
    database,
  ]);

  return chatListQuery;
}

export default useChatListQuery;
