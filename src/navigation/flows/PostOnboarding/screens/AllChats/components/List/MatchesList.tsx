import {
  sortChatRoomList,
  useChatListQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useRef, useState } from 'react';

import { getChatroomsWithListener } from '@db';
import { constants } from '@foundation';
import { ChatRoom, DBChatroom, MatchChatRoom } from '@types';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import { ActivityIndicator, View } from 'react-native';
import TileList from '../TileList';
import type { Props } from './types';

const filterId = 18868;
const MatchesList = ({ onTilePress }: Props) => {
  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const PAGE_SIZE = 20;
  const { data: selfUserId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const db = useSQLiteContext();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pageRef = useRef(0);
  const isFetchingRef = useRef(false);
  const loadingMore = isFetching && page > 0;

  const filterChatrooms = useCallback(
    (dbChatrooms: DBChatroom[]) => {
      return dbChatrooms
        .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
        .filter((chatroom) => {
          const msLeft =
            chatroom.type === 'MATCH'
              ? ((chatroom as MatchChatRoom).expireAfter ??
                  (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
                Date.now()
              : (chatroom?.createdOn ?? 0) +
                constants.MS_IN_TWO_DAYS -
                Date.now();

          const isDismissed = chatroom.dismissedUserIds?.includes(selfUserId);
          const hasLastMessage = !!chatroom?.lastMessageDetails;
          if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
          if (chatroom.userIds?.includes(filterId)) return false;
          return true;
        });
    },
    [selfUserId]
  );

  const fetchChatrooms = useCallback(
    async (reset = false) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      setIsFetching(true);
      try {
        const offset = reset ? 0 : pageRef.current * PAGE_SIZE;
        const { chatrooms: initialChatrooms } = await getChatroomsWithListener(
          db,
          ['MATCH', 'OUTREACH', 'EXTERNAL', 'REWARDS'],
          false,
          {
            limit: PAGE_SIZE,
            offset,
          }
        );
        const filtered = filterChatrooms(initialChatrooms);
        setHasMore(initialChatrooms.length === PAGE_SIZE);
        setChatrooms((prev) => {
          const merged = reset ? filtered : [...prev, ...filtered];
          return sortChatRoomList(merged);
        });
        pageRef.current = reset ? 1 : pageRef.current + 1;
        setPage(pageRef.current);
      } catch (error) {
        console.error('Error setting up chatrooms:', error);
      } finally {
        isFetchingRef.current = false;
        setIsFetching(false);
      }
    },
    [db, filterChatrooms]
  );

  useEffect(() => {
    const setupChatrooms = async (event: DatabaseChangeEvent | null) => {
      if (event == null || event?.tableName === 'chatrooms') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          fetchChatrooms(true);
        }, 100);
      }
    };

    setupChatrooms(null);
    const removeListener = addDatabaseChangeListener(setupChatrooms);
    return () => {
      removeListener.remove();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [db, fetchChatrooms, selfUserId]);

  const loadMore = () => {
    if (!hasMore || isFetching) return;
    fetchChatrooms();
  };
  if (!chatrooms?.length && isFetching) {
    return (
      <View style={{ flex: 1, alingItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return (
    <TileList
      data={chatrooms}
      isLoadingMore={loadingMore}
      onEndReached={loadMore}
      onTilePress={onTilePress}
    />
  );
};

export default MatchesList;
