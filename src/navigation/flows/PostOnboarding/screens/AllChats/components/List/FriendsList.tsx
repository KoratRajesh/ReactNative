import TileList from '../TileList';

import { useChatListQuery } from '@hooks';

import type { Props } from './types';
import { useEffect, useState } from 'react';
import { useDatabase } from '@providers';
import { Chatroom } from '@db';
import { Q } from '@nozbe/watermelondb';

const FriendsList = ({ onTilePress }: Props) => {
  const { data = [] } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  const database = useDatabase();
  const [chatList, setChatList] = useState<Chatroom[]>([]);

  useEffect(() => {
    database
      .get('chatrooms')
      .query(
        Q.and(
          Q.where('type', Q.oneOf(['FRIEND'])),
          Q.where('is_archived', false),
          Q.where('last_message_details', Q.notEq(null)),
          Q.where('is_deleted', Q.notEq(true))
        )
      )
      .then((chatrooms) => {
        setChatList(chatrooms as Chatroom[]);
      });
  }, [database, data]);

  return <TileList data={chatList} onTilePress={onTilePress} />;
};

export default FriendsList;
