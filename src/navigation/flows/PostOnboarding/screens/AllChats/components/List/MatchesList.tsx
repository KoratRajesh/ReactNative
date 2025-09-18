import {
  sortChatRoomList,
  useChatListQuery,
  useUserDetailsQuery,
} from '@hooks';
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
  const { data: selfUserId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const realm = useRealm();
  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['MATCH', 'OUTREACH', 'EXTERNAL', 'REWARDS']
    );

    setChatrooms(
      sortChatRoomList(
        filteredObjects
          .map((m) => JSON.parse(m.chatroom as string))
          .filter(
            (chatroom) =>
              !chatroom.dismissedUserIds?.includes(selfUserId) &&
              !chatroom.userIds?.includes(filterId)
          ) as ChatRoom[]
      )
    );
    filteredObjects.addListener((collection) => {
      setChatrooms(
        sortChatRoomList(
          collection
            .map((m) => JSON.parse(m.chatroom as string))
            .filter(
              (chatroom) =>
                !chatroom.dismissedUserIds?.includes(selfUserId) &&
                !chatroom.userIds?.includes(filterId)
            ) as ChatRoom[]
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
  }, [realm, selfUserId]);
  return <TileList data={chatrooms} onTilePress={onTilePress} />;
};

export default MatchesList;
