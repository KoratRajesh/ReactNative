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
import type { ChatRoom, ChatRoomRaw, FriendChatRoom } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';
import {
  addChatroomToRealm,
  addChatroomsToRealm,
  deleteChatroomFromRealm,
} from '@db';
import {
  createFirestoreQuery,
  getParsedChatList,
  parseMnOChatRoom,
  sortChatRoomList,
} from './utils';
import { reorderChatRoom, transformRawChatRoom } from '../utils';

import Constants from 'expo-constants';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';
import { useSignInStatus } from '../../auth';
import { useUserDetailsQuery } from '../../userDetails';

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

  const realm = useRealm();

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
      addChatroomsToRealm({
        realm,
        chatrooms: sortedChatRoomList.map((ch) => {
          const isUserInvisible =
            (ch.isClosed ?? false) ||
            ((ch.invisibleToUserIds ?? []) &&
              Array.isArray(ch.invisibleToUserIds) &&
              (ch.invisibleToUserIds.length ?? 0) > 0 &&
              ch.invisibleToUserIds.includes(userId));
          const isUserInArchived =
            ch && ch.archived && (ch.archived.length ?? 0) > 0
              ? ch.archived.includes(userId)
              : false;
          return {
            chatroom: JSON.stringify(ch),
            chatroomId: ch.chatRoomId,
            isArchived: isUserInArchived,
            lastMessageTime: ch.lastMessageDetails?.createdAt,
            type: ch.type,
            lastMessageDetails: ch.lastMessageDetails
              ? JSON.stringify(ch.lastMessageDetails)
              : undefined,
            isDeleted: isUserInvisible,
            isEmpty: ch.isEmpty,
          };
        }),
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
            if (updatedRoomRaw.is_closed) {
              deleteChatroomFromRealm({
                realm: realm,
                chatroomId: updatedRoomRaw.chatroom_id,
              });
            } else {
              let transformedChatroom: ChatRoom | null = null;
              switch (updatedRoomRaw.doc_type) {
                case 'BFF_MATCH':
                  transformedChatroom = transformRawChatRoom(
                    updatedRoomRaw,
                    'FRIEND'
                  );
                  break;
                case 'EXTERNAL':
                  transformedChatroom = transformRawChatRoom(
                    updatedRoomRaw,
                    'EXTERNAL'
                  );
                  break;
                case 'MATCH':
                  transformedChatroom = transformRawChatRoom(
                    updatedRoomRaw,
                    'MATCH'
                  );
                  console.log('transformed chatroom', transformedChatroom);
                  break;
                case 'OUTREACH':
                  transformedChatroom = transformRawChatRoom(
                    updatedRoomRaw,
                    'OUTREACH'
                  );
                  break;
              }
              if (transformedChatroom)
                addChatroomToRealm({
                  realm,
                  chatroom: {
                    chatroom: JSON.stringify(transformedChatroom),
                    chatroomId: updatedRoomRaw.chatroom_id,
                    isArchived:
                      transformedChatroom &&
                      transformedChatroom.archived &&
                      (transformedChatroom.archived.length ?? 0) > 0
                        ? transformedChatroom.archived.includes(userId)
                        : false,
                    isDeleted:
                      (transformedChatroom.isClosed ?? false) ||
                      ((transformedChatroom.invisibleToUserIds ?? []) &&
                        Array.isArray(transformedChatroom.invisibleToUserIds) &&
                        (transformedChatroom.invisibleToUserIds.length ?? 0) >
                          0 &&
                        transformedChatroom.invisibleToUserIds.includes(
                          userId
                        )),
                    lastMessageDetails: transformedChatroom.lastMessageDetails
                      ? JSON.stringify(transformedChatroom.lastMessageDetails)
                      : undefined,
                    type: transformedChatroom.type,
                    lastMessageTime: transformedChatroom.lastMessageDetails
                      ? transformedChatroom.lastMessageDetails.createdAt
                      : undefined,
                    isEmpty: transformedChatroom.isEmpty,
                  },
                });
            }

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

      return () => {
        unsubscribe();
      };
    }
  }, [chatListType, chatRoomTypeValue, isSignedIn, queryClient, realm, userId]);

  return chatListQuery;
}

export default useChatListQuery;
