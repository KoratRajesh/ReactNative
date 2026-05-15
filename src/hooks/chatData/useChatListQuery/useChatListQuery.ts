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
import { Logger } from '@utils';

import { sortChatRoomList } from './utils';

import type { ChatRoom } from '@types';
import Constants from 'expo-constants';
import { useCallback } from 'react';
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

  const chatRoomTypeValue = chatRoomType ?? 'both';

  // Memoized selector — React Query re-runs it inside its observer whenever the
  // ChatRoomsV2 cache changes. No useEffect + setQueryData needed, so no risk of
  // infinite update loops.
  const select = useCallback(
    (allChatrooms: ChatRoom[]) => {
      console.log('>>allChatrooms', allChatrooms);
      if (!userId) return [] as ChatRoom[];

      const filtered = allChatrooms.filter((room) => {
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
          case 'matches':
            matchesListType =
              room.type === 'MATCH' && !isArchived && !isDeleted;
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

        if (chatRoomTypeValue === 'empty') return room.isEmpty;
        if (chatRoomTypeValue === 'nonEmpty') return !room.isEmpty;
        return true;
      });

      return sortChatRoomList(filtered);
    },
    [userId, chatListType, chatRoomTypeValue]
  );

  const result = useChatRoomsV2Query({ ...options, select } as Parameters<
    typeof useChatRoomsV2Query
  >[0]);

  const wrappedResult = {
    ...result,
    enabled: isSignedIn && !!userId,
    retry: REQUEST_RETRY_COUNT,
    // Refetch is intentionally a no-op: the Firestore listener keeps ChatRoomsV2
    // up-to-date at all times. Calling the underlying queryFn would reset to []
    // since the query is listener-driven, not fetch-driven.
    refetch: () => Promise.resolve(result as never),
  };

  if (onError && result.isError) {
    onError(result.error as Error);
    Logger.error({ error: new Error('Failed to fetch chatrooms list') });
  }

  return wrappedResult as unknown as
    | ArchivedQueryResult
    | FriendsQueryResult
    | MnOQueryResult
    | DeletedQueryResult;
}

export default useChatListQuery;
