import { addChatroomToRealm, deleteChatroomFromRealm } from '@db';
import { useQueryClient } from '@providers';
import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { useRealm } from '@realm/react';
import type { ChatRoom, ChatRoomRaw, FriendChatRoom } from '@types';
import { QueryKeyGenerator } from '@utils';
import { convertKeysToCamel } from '@utils/utility';
import { useCallback, useEffect, useRef } from 'react';
import { useUserDetailsQuery } from '../userDetails';
import type { MnOChatRoom } from './useChatListQuery/types';
import { parseMnOChatRoom } from './useChatListQuery/utils';
import { reorderChatRoom, transformRawChatRoom } from './utils';
import { AnalyticsManager, EventEnum } from '@managers';

// Module-level flag to ensure only one listener is active
let isListenerActive = false;

/**
 * Singleton hook to listen for real-time chatroom updates from Firestore
 * This hook ensures only ONE listener is active across the entire app
 * Use with useChatRoomsV2Query to access the data via React Query
 */
const useChatRoomsV2Listener = () => {
  const queryClient = useQueryClient();
  const { data: userData } = useUserDetailsQuery();
  const realm = useRealm();
  const isFirstSnapshot = useRef(true);
  /**
   * Handles Realm synchronization and updates all relevant query caches
   * for different chat list types (archived, friends, matchesAndOutreach, deleted)
   */
  const handleRealmSync = useCallback(
    (
      snapShot: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>
    ) => {
      const userId = userData?.userId;
      if (!userId) return;

      snapShot.docChanges().forEach((changedSnapshot) => {
        const updatedRoomRaw = changedSnapshot.doc.data() as ChatRoomRaw;
        const isArchiveRoom =
          updatedRoomRaw.archived?.includes(userId) ?? false;

        // Handle Realm updates
        if (updatedRoomRaw.is_closed || changedSnapshot.type === 'removed') {
          deleteChatroomFromRealm({
            realm,
            chatroomId: updatedRoomRaw.chatroom_id,
          });
          queryClient.removeQueries(
            QueryKeyGenerator.ChatRoom(updatedRoomRaw.chatroom_id)
          );
        } else {
          const transformedChatroom = transformChatRoom(updatedRoomRaw);
          queryClient.setQueryData(
            QueryKeyGenerator.ChatRoom(updatedRoomRaw.chatroom_id),
            transformedChatroom
          );
          if (transformedChatroom) {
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
                    (transformedChatroom.invisibleToUserIds.length ?? 0) > 0 &&
                    transformedChatroom.invisibleToUserIds.includes(userId)),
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
        }

        let chatListType:
            | 'archived'
            | 'matchesAndOutreach'
            | 'friends'
            | 'deleted',
          chatRoomType: 'both' | 'empty' | 'nonEmpty';
        if (isArchiveRoom) {
          chatListType = 'archived';
        } else if (updatedRoomRaw.is_closed) {
          chatListType = 'deleted';
        } else if (updatedRoomRaw.doc_type === 'BFF_MATCH') {
          chatListType = 'friends';
        } else {
          chatListType = 'matchesAndOutreach';
        }

        if (updatedRoomRaw.is_empty) {
          chatRoomType = 'empty';
        } else {
          chatRoomType = 'nonEmpty';
        }
        const queryKey = QueryKeyGenerator.ChatRoomList(
          chatListType,
          chatRoomType
        );

        if (changedSnapshot.type === 'removed') {
          queryClient.setQueryData<Array<FriendChatRoom | MnOChatRoom>>(
            queryKey,
            (chatlist) => {
              return chatlist?.filter(
                (chatroom) => chatroom.chatRoomId !== updatedRoomRaw.chatroom_id
              );
            }
          );
        } else {
          // Update based on chat list type
          switch (chatListType) {
            case 'archived': {
              if (isArchiveRoom) {
                const queryData =
                  queryClient.getQueryData<Array<FriendChatRoom | MnOChatRoom>>(
                    queryKey
                  );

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
              }
              break;
            }
            case 'friends': {
              if (!isArchiveRoom && updatedRoomRaw.doc_type === 'BFF_MATCH') {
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
              if (
                !isArchiveRoom &&
                [
                  'MATCH',
                  'OUTREACH',
                  'EXTERNAL',
                  'GOLDEN_MATCH',
                  'REWARDS',
                ].includes(updatedRoomRaw.doc_type)
              ) {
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
              const isDeleted =
                updatedRoomRaw.invisible_to_user_ids?.includes(userId) ?? false;
              if (isDeleted) {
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
    },
    [queryClient, realm, userData?.userId]
  );
  useEffect(() => {
    if (!userData?.userId) return;

    // Prevent multiple listener instances
    if (isListenerActive) {
      return;
    }

    isListenerActive = true;

    const query = firestore()
      .collection('chatrooms_v2')
      .where('user_ids', 'array-contains', userData.userId);

    const unsubscribe = query.onSnapshot(
      (snapshot) => {
        console.log(
          'Received chatrooms snapshot with ',
          snapshot.docChanges().length,
          ' changes'
        );
        // On first load, set all chatrooms
        if (
          isFirstSnapshot.current &&
          snapshot.metadata.fromCache === false &&
          snapshot.docChanges().length === snapshot.docs.length
        ) {
          isFirstSnapshot.current = false;

          const chatrooms: ChatRoom[] = [];

          snapshot.docs.forEach((doc) => {
            const chatRoomRaw = doc.data() as ChatRoomRaw;
            if (!chatRoomRaw) return;

            const transformedChatroom = transformChatRoom(chatRoomRaw);
            if (transformedChatroom) {
              chatrooms.push(transformedChatroom);
            }
          });

          queryClient.setQueryData(QueryKeyGenerator.ChatRoomsV2(), chatrooms);
        } else {
          // On subsequent updates, only update the changed documents
          queryClient.setQueryData(
            QueryKeyGenerator.ChatRoomsV2(),
            (oldData: ChatRoom[] | undefined) => {
              if (!oldData) {
                // If no existing data, set all chatrooms
                const chatrooms: ChatRoom[] = [];

                snapshot.docs.forEach((doc) => {
                  const chatRoomRaw = doc.data() as ChatRoomRaw;
                  if (!chatRoomRaw) return;

                  const transformedChatroom = transformChatRoom(chatRoomRaw);
                  if (transformedChatroom) {
                    chatrooms.push(transformedChatroom);
                  }
                });

                return chatrooms;
              }

              const updatedChatrooms = [...oldData];
              handleRealmSync(snapshot);
              snapshot.docChanges().forEach((change) => {
                const chatRoomRaw = change.doc.data() as ChatRoomRaw;
                if (!chatRoomRaw) return;

                const chatroom = transformChatRoom(chatRoomRaw);
                if (!chatroom) return;

                const existingIndex = updatedChatrooms.findIndex(
                  (room) => room.chatRoomId === chatroom.chatRoomId
                );

                if (change.type === 'added') {
                  // Add new chatroom if it doesn't exist
                  if (existingIndex === -1) {
                    updatedChatrooms.push(chatroom);
                  }
                } else if (change.type === 'modified') {
                  // Update existing chatroom
                  if (existingIndex !== -1) {
                    updatedChatrooms[existingIndex] = chatroom;
                  }
                } else if (change.type === 'removed') {
                  // Remove chatroom
                  if (existingIndex !== -1) {
                    updatedChatrooms.splice(existingIndex, 1);
                  }
                }
              });

              return updatedChatrooms;
            }
          );
        }

        // Update MatchTypeBasedChats query cache
        const matchTypeData = (
          snapshot && snapshot.docs ? snapshot.docs : []
        ).map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            user_ids: Array.isArray(data.user_ids) ? data.user_ids : [],
            matchType: data.u1_match_action_type ?? 'NORMAL',
            users: data.users ?? {},
          };
        });

        queryClient.setQueryData(
          QueryKeyGenerator.MatchTypeBasedChats(),
          matchTypeData
        );
      },
      (error: Error) => {
        AnalyticsManager.logEvent({
          eventName: 'chatRoomsV2ListenerError',
          eventType: EventEnum.ChatroomV2,
          properties: {
            errorMessage:
              error instanceof Error ? error.message : 'Unknown_error',
            userId: userData?.userId ?? -1,
          },
        });
      }
    );

    return () => {
      isListenerActive = false;
      isFirstSnapshot.current = true;
      unsubscribe();
    };
  }, [userData?.userId, queryClient, realm, handleRealmSync]);
};

/**
 * Helper function to transform raw chatroom data based on doc_type
 */
function transformChatRoom(chatRoomRaw: ChatRoomRaw): ChatRoom | null {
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
    default:
      return convertKeysToCamel(chatRoomRaw) as ChatRoom;
  }
}

export default useChatRoomsV2Listener;
