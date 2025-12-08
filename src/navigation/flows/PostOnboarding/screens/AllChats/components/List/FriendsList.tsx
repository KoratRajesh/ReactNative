import TileList from '../TileList';

import { sortChatRoomList, useChatListQuery } from '@hooks';

import type { Props } from './types';
import { ChatRoom } from '@types';
import { useEffect, useRef, useState } from 'react';
import {
  useSQLiteContext,
  addDatabaseChangeListener,
  DatabaseChangeEvent,
} from 'expo-sqlite';
import { getFriendChatroomsFromSQLite } from '@db/sqllite/operations/chatroomOperations';

const FriendsList = ({ onTilePress }: Props) => {
  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);

  const db = useSQLiteContext();
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const processFriendChatrooms = async (
      event: null | DatabaseChangeEvent
    ) => {
      if (event === null || event?.tableName === 'chatrooms') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(async () => {
          try {
            const dbChatrooms = await getFriendChatroomsFromSQLite(db);
            const friendChatrooms = dbChatrooms.map((m) =>
              JSON.parse(m.chatroom as string)
            ) as ChatRoom[];

            setChatrooms(sortChatRoomList(friendChatrooms));
          } catch (error) {
            console.error('Error processing friend chatrooms:', error);
          }
        }, 100);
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
  }, [db]);

  return <TileList data={chatrooms} onTilePress={onTilePress} />;
};

export default FriendsList;
