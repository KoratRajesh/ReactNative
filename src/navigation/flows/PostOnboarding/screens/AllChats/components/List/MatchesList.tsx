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
          Q.where('last_message_details', Q.notEq(null)),
          Q.where('is_deleted', Q.notEq(true))
        )
      )
      .then((chatrooms) => {
        const list = chatrooms as Chatroom[];
        const sortedList = list.sort((firstChatRoom, secondChatRoom) => {
          const first = JSON.parse(firstChatRoom.chatroom);
          const second = JSON.parse(secondChatRoom.chatroom);
          const firstRoomTimestamp =
            first.lastMessageDetails?.updatedAt ?? first.createdOn;
          const secondRoomTimestamp =
            second.lastMessageDetails?.updatedAt ?? second.createdOn;

          return secondRoomTimestamp - firstRoomTimestamp;
        });
        setChatList(sortedList as Chatroom[]);
      });
  }, [database, data]);

  return <TileList data={chatList} onTilePress={onTilePress} />;
};

export default MatchesList;
