import TileList from '../TileList';

import { useChatListQuery } from '@hooks';

import { getFriendChatroomsFromSQLite } from '@db/sqllite/operations/chatroomOperations';
import { ChatRoom } from '@types';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import type { Props } from './types';

const FriendsList = ({ onTilePress }: Props) => {
  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const PAGE_SIZE = 20;
  const loadingMore = isFetching && page > 0;

  const db = useSQLiteContext();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fetchChatrooms = async (reset = false, term = searchTerm) => {
      if (isFetching) return;
      setIsFetching(true);
      try {
        const offset = reset ? 0 : page * PAGE_SIZE;
        const dbChatrooms = await getFriendChatroomsFromSQLite(db, {
          limit: PAGE_SIZE,
          offset,
          searchTerm: term,
        });
        const friendChatrooms = dbChatrooms.map(
          (m) => JSON.parse(m.chatroom as string) as ChatRoom
        );
        setHasMore(dbChatrooms.length === PAGE_SIZE);
        setChatrooms((prev) =>
          reset ? friendChatrooms : [...prev, ...friendChatrooms]
        );
        setPage((prev) => (reset ? 1 : prev + 1));
      } catch (error) {
        console.error('Error processing friend chatrooms:', error);
      } finally {
        setIsFetching(false);
      }
    };

    const processFriendChatrooms = async (
      event: null | DatabaseChangeEvent
    ) => {
      if (event === null || event?.tableName === 'chatrooms') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          fetchChatrooms(true);
        }, 500);
      }
    };

    processFriendChatrooms(null);

    const removeListener = addDatabaseChangeListener(processFriendChatrooms);

    return () => {
      removeListener.remove();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [db, isFetching, page, searchTerm]);

  const handleSearchTermChange = (term: string) => {
    setSearchTerm(term);
    setPage(0);
    setHasMore(true);
    const fetchWithSearch = async () => {
      try {
        const dbChatrooms = await getFriendChatroomsFromSQLite(db, {
          limit: PAGE_SIZE,
          offset: 0,
          searchTerm: term,
        });
        const friendChatrooms = dbChatrooms.map(
          (m) => JSON.parse(m.chatroom as string) as ChatRoom
        );
        setHasMore(dbChatrooms.length === PAGE_SIZE);
        setChatrooms(friendChatrooms);
        setPage(1);
      } catch (error) {
        console.error('Error processing friend chatrooms:', error);
      }
    };
    fetchWithSearch();
  };

  const loadMore = useCallback(() => {
    if (!hasMore || isFetching) return;
    const fetchNextPage = async () => {
      try {
        const dbChatrooms = await getFriendChatroomsFromSQLite(db, {
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
          searchTerm,
        });
        const friendChatrooms = dbChatrooms.map(
          (m) => JSON.parse(m.chatroom as string) as ChatRoom
        );
        setHasMore(dbChatrooms.length === PAGE_SIZE);
        setChatrooms((prev) => [...prev, ...friendChatrooms]);
        setPage((prev) => prev + 1);
      } catch (error) {
        console.error('Error processing friend chatrooms:', error);
      }
    };
    fetchNextPage();
  }, [PAGE_SIZE, db, hasMore, isFetching, page, searchTerm]);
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
      searchTerm={searchTerm}
      onEndReached={loadMore}
      onSearchTermChange={handleSearchTermChange}
      onTilePress={onTilePress}
    />
  );
};

export default FriendsList;
