import TileList from '../TileList';

import { sortChatRoomList, useChatListQuery } from '@hooks';

import type { Props } from './types';
import { ChatRoom } from '@types';
import { useEffect, useState } from 'react';
import { useRealm } from '@realm/react';

const FriendsList = ({ onTilePress }: Props) => {
  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);

  const realm = useRealm();
  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['FRIEND']
    );

    setChatrooms(
      sortChatRoomList(
        filteredObjects.map((m) =>
          JSON.parse(m.chatroom as string)
        ) as ChatRoom[]
      )
    );
    filteredObjects.addListener((collection) => {
      setChatrooms(
        sortChatRoomList(
          collection.map((m) => JSON.parse(m.chatroom as string)) as ChatRoom[]
        )
      );
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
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

export default FriendsList;
