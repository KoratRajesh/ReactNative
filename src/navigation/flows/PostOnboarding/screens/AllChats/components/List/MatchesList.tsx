import TileList from '../TileList';

import { useChatListQuery } from '@hooks';

import type { Props } from './types';
import { useDatabase } from '@providers';
import { useEffect, useState } from 'react';
import { Chatroom } from '@db';
import { Q } from '@nozbe/watermelondb';

const MatchesList = ({ onTilePress }: Props) => {
  const { data = [] } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const database = useDatabase();
  const [chatList, setChatList] = useState<Chatroom[]>([]);

  useEffect(() => {
    database
      .get('chatrooms')
      .query(
        Q.and(
          Q.where('type', Q.oneOf(['MATCH', 'OUTREACH'])),
          Q.where('is_archived', false),
          Q.where('last_message_details', Q.notEq(null))
        )
      )
      .then((chatrooms) => {
        setChatList(chatrooms as Chatroom[]);
      });
  }, [database, data]);

  return <TileList data={chatList} onTilePress={onTilePress} />;
};

export default MatchesList;
