import TileList from '../TileList';

import { useChatListQuery } from '@hooks';

import type { Props } from './types';

const FriendsList = ({ onTilePress }: Props) => {
  const { data: chatrooms = [] } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  return <TileList data={chatrooms} onTilePress={onTilePress} />;
};

export default FriendsList;
