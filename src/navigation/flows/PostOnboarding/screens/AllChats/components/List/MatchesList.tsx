import TileList from '../TileList';

import { useChatListQuery } from '@hooks';

import type { Props } from './types';

const MatchesList = ({ onTilePress }: Props) => {
  const { data = [] } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  return <TileList data={data} onTilePress={onTilePress} />;
};

export default MatchesList;
