import type {
  ArchivedQueryArgs,
  ArchivedQueryResult,
  DeletedQueryArgs,
  DeletedQueryResult,
  FriendsQueryArgs,
  FriendsQueryResult,
  MnOQueryArgs,
  MnOQueryResult,
} from './types';
import { Logger, QueryKeyGenerator } from '@utils';

import { addChatroomsToRealm } from '@db';
import { sortChatRoomList } from './utils';

import Constants from 'expo-constants';
import { useQuery } from '@tanstack/react-query';
import { useRealm } from '@realm/react';
import { useSignInStatus } from '../../auth';
import { useUserDetailsQuery } from '../../userDetails';
import useChatRoomsV2Query from '../useChatRoomsV2Query';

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

  // Get all chatrooms from the cached data (populated by useChatRoomsV2Listener)
  const { data: allChatrooms = [] } = useChatRoomsV2Query();

  /**
   * Filters and sorts chatrooms from the cached data instead of fetching from Firestore.
   * The listener (useChatRoomsV2Listener) keeps the cache up-to-date.
   */
  const chatListQuery = useQuery({
    queryKey: QueryKeyGenerator.ChatRoomList(chatListType, chatRoomTypeValue),
    queryFn: () => {
      if (!userId) {
        throw new Error('Failed to obtain user ID');
      }

      // Filter chatrooms based on chatListType and chatRoomType
      const filteredChatrooms = allChatrooms.filter((room) => {
        // Filter by list type
        const isArchived = room.archived?.includes(userId) ?? false;
        const isDeleted = room.invisibleToUserIds?.includes(userId) ?? false;

        let matchesListType = false;
        switch (chatListType) {
          case 'archived':
            matchesListType = isArchived;
            break;
          case 'deleted':
            matchesListType = isDeleted;
            break;
          case 'friends':
            matchesListType =
              room.type === 'FRIEND' && !isArchived && !isDeleted;
            break;
          case 'matchesAndOutreach':
            matchesListType =
              [
                'MATCH',
                'OUTREACH',
                'EXTERNAL',
                'GOLDEN_MATCH',
                'REWARDS',
              ].includes(room.type) &&
              !isArchived &&
              !isDeleted;
            break;
        }

        if (!matchesListType) return false;

        // Filter by room type (empty/nonEmpty/both)
        if (chatRoomTypeValue === 'empty') {
          return room.isEmpty;
        } else if (chatRoomTypeValue === 'nonEmpty') {
          return !room.isEmpty;
        }
        return true; // 'both'
      });

      const sortedChatRoomList = sortChatRoomList(filteredChatrooms);

      // Add to Realm for offline access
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

  return chatListQuery;
}

export default useChatListQuery;
