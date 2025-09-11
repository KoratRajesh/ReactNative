import { sortChatRoomList, useChatListQuery } from '@hooks';
import { useEffect, useState } from 'react';

import { ChatRoom } from '@types';
import type { Props } from './types';
import TileList from '../TileList';
import { useRealm } from '@realm/react';

const filterId = 18868;
const MatchesList = ({ onTilePress }: Props) => {
  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);

  const realm = useRealm();
  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['MATCH', 'OUTREACH', 'EXTERNAL', 'REWARDS']
    );

    setChatrooms(
      sortChatRoomList(
        (
          filteredObjects
            .map((m) => JSON.parse(m.chatroom as string))
            .filter(
              (chatroom) => !chatroom.userIds?.includes(filterId)
            ) as ChatRoom[]
        ).filter((c) => c.invisibleToUserIds?.length === 0)
      )
    );
    filteredObjects.addListener((collection) => {
      setChatrooms(
        sortChatRoomList(
          (
            collection
              .map((m) => JSON.parse(m.chatroom as string))
              .filter(
                (chatroom) => !chatroom.userIds?.includes(filterId)
              ) as ChatRoom[]
          ).filter((c) => c.invisibleToUserIds?.length === 0)
        )
      );
    });

    // const listener = filteredObjects.addListener((collection, changes) => {
    //   // Handle changes here
    //   console.log('Collection changed:', collection);
    // });
    // return () => {
    //   // Clean up the listener when the component unmounts
    // };
  }, [realm]);
  return <TileList data={chatrooms} onTilePress={onTilePress} />;
};

export default MatchesList;
