import TileList from '../TileList';

import { useChatListQuery } from '@hooks';

import type { Props } from './types';

const FriendsList = ({ onTilePress }: Props) => {
  const { data = [] } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  return <TileList data={data} onTilePress={onTilePress} />;
};

export default FriendsList;
