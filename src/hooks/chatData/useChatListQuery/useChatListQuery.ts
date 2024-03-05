import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useSignInStatus } from '../../auth';
import { useUserDetailsQuery } from '../../userDetails';
import { useDatabase, useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import {
  createFirestoreQuery,
  getParsedChatList,
  parseMnOChatRoom,
  sortChatRoomList,
  writeChatroomsToDb,
} from './utils';
import { reorderChatRoom, transformRawChatRoom } from '../utils';

import type {
  ArchivedQueryArgs,
  ArchivedQueryResult,
  DeletedQueryArgs,
  DeletedQueryResult,
  FriendsQueryArgs,
  FriendsQueryResult,
  MnOChatRoom,
  MnOQueryArgs,
  MnOQueryResult,
} from './types';
import type { ChatRoomRaw, FriendChatRoom } from '@types';
import { Q } from '@nozbe/watermelondb';
import { Chatroom } from '@db';
import { ERROR, logMessage } from 'react-native-embrace';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

function useChatListQuery(args: ArchivedQueryArgs): ArchivedQueryResult;
function useChatListQuery(args: FriendsQueryArgs): FriendsQueryResult;
function useChatListQuery(args: MnOQueryArgs): MnOQueryResult;
function useChatListQuery(args: DeletedQueryArgs): DeletedQueryResult;
function useChatListQuery({
  chatListType,
  onError,
  chatRoomType,
  ...options
}: ArchivedQueryArgs | FriendsQueryArgs | MnOQueryArgs | DeletedQueryArgs):
  | ArchivedQueryResult
  | FriendsQueryResult
  | MnOQueryResult
  | DeletedQueryResult {
  const { isSignedIn } = useSignInStatus();
  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });

  const database = useDatabase();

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
      if (collectionSnapshot.metadata.fromCache) {
        logMessage('Firebase Chat list hit cache', ERROR, undefined, true);
        throw Error('getting from cache');
      }
      const chatRoomList = getParsedChatList({
        chatRoomRawCollection: collectionSnapshot,
        listType: chatListType,
        getIsChatRoomArchived: (room) =>
          room.archived?.includes(userId) ?? false,
        getIsChatRoomDeleted: (room) =>
          room.invisible_to_user_ids?.includes(userId) ?? false,
      });
      const sortedChatRoomList = sortChatRoomList(chatRoomList);
      writeChatroomsToDb({
        database,
        chatListType,
        chatrooms: sortedChatRoomList.slice(
          0,
          Math.min(20, sortChatRoomList.length)
        ),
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
    refetchOnWindowFocus: 'always',
    onError: (error) => {
      if (onError) {
        onError(error);
      }
      const data = queryClient.getQueryData(
        QueryKeyGenerator.ChatRoomList(chatListType, chatRoomTypeValue)
      );
      const typeArray =
        chatListType === 'matchesAndOutreach'
          ? ['MATCH', 'OUTREACH']
          : ['FRIEND'];

      const andQuery = [] as Q.Where[];

      if (chatListType != 'archived') {
        andQuery.push(Q.where('type', Q.oneOf(typeArray)));
      }

      andQuery.push(
        Q.where('is_archived', chatListType === 'archived' ? true : false)
      );
      if (chatRoomType != 'both')
        andQuery.push(
          Q.where(
            'last_message_details',
            chatRoomType === 'empty' ? Q.eq(null) : Q.notEq(null)
          )
        );

      andQuery.push(Q.where('is_deleted', Q.notEq(true)));

      if (!data) {
        database
          .get('chatrooms')
          .query(Q.and(andQuery))
          .then((dbchatrooms: Chatroom[]) => {
            const chatrooms = dbchatrooms.map((a) => JSON.parse(a.chatroom));

            queryClient.setQueryData(
              QueryKeyGenerator.ChatRoomList(chatListType, chatRoomTypeValue),
              () => {
                return chatrooms;
              }
            );
          });
      }
      Logger.error({
        error: new Error('Failed to fetch chatrooms list'),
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
        if (snapshot)
          // TODO: Handle cases of archived/deleted chatrooms.
          snapshot.docChanges().forEach(async (changedSnapshot) => {
            const updatedRoomRaw = changedSnapshot.doc.data() as ChatRoomRaw;
            const isArchiveRoom =
              updatedRoomRaw.archived?.includes(userId) ?? false;

            if (changedSnapshot.type === 'removed') {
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
                  const queryData =
                    queryClient.getQueryData<
                      Array<FriendChatRoom | MnOChatRoom>
                    >(queryKey);

                  const updatedRoom =
                    updatedRoomRaw.doc_type === 'BFF_MATCH'
                      ? transformRawChatRoom(updatedRoomRaw, 'FRIEND')
                      : parseMnOChatRoom(updatedRoomRaw);

                  const reorderedList = reorderChatRoom(
                    updatedRoom,
                    queryData ?? []
                  );

                  queryClient.setQueryData<Array<FriendChatRoom | MnOChatRoom>>(
                    queryKey,
                    (chatList) => {
                      if (!chatList) {
                        return;
                      }
                      return reorderedList;
                    }
                  );

                  break;
                }
                case 'friends': {
                  if (!isArchiveRoom) {
                    const queryData =
                      queryClient.getQueryData<FriendChatRoom[]>(queryKey);

                    const updatedRoom = transformRawChatRoom(
                      updatedRoomRaw,
                      'FRIEND'
                    );

                    const reorderedList = reorderChatRoom(
                      updatedRoom,
                      queryData ?? []
                    );

                    queryClient.setQueryData<FriendChatRoom[]>(queryKey, () => {
                      return reorderedList;
                    });
                  }

                  break;
                }
                case 'matchesAndOutreach': {
                  if (!isArchiveRoom) {
                    const queryData =
                      queryClient.getQueryData<MnOChatRoom[]>(queryKey);

                    const updatedRoom = parseMnOChatRoom(updatedRoomRaw);
                    const reorderedList = reorderChatRoom(
                      updatedRoom,
                      queryData ?? []
                    );

                    queryClient.setQueryData<MnOChatRoom[]>(queryKey, () => {
                      return reorderedList;
                    });
                  }

                  break;
                }
                case 'deleted': {
                  if (!isArchiveRoom) {
                    const queryData =
                      queryClient.getQueryData<MnOChatRoom[]>(queryKey);

                    const updatedRoom = parseMnOChatRoom(updatedRoomRaw);
                    const reorderedList = reorderChatRoom(
                      updatedRoom,
                      queryData ?? []
                    );

                    queryClient.setQueryData<MnOChatRoom[]>(queryKey, () => {
                      return reorderedList;
                    });
                  }

                  break;
                }
              }
            }
          });
      });

      return unsubscribe;
    }
  }, [chatListType, chatRoomTypeValue, isSignedIn, queryClient, userId]);

  return chatListQuery;
}

export default useChatListQuery;
