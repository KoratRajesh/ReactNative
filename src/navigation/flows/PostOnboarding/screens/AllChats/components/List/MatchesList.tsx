import { sortChatRoomList, useChatListQuery, useUserDetailsQuery } from '@hooks';
import { useMemo } from 'react';

import type { MatchChatRoom } from '@types';
import type { Props } from './types';
import TileList from '../TileList';
import { constants } from '@foundation';

const filterId = 18868;

const MatchesList = ({ onTilePress }: Props) => {
  const { data: rawChatrooms = [] } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const { data: selfUserId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatrooms = useMemo(
    () =>
      sortChatRoomList(
        rawChatrooms.filter((chatroom) => {
          const msLeft =
            ((chatroom as MatchChatRoom)?.expireAfter ??
              (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
            Date.now();
          const isDismissed = chatroom.dismissedUserIds?.includes(selfUserId);
          const hasLastMessage = !!chatroom?.lastMessageDetails;
          if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
          if (chatroom.userIds?.includes(filterId)) return false;
          return true;
        })
      ),
    [rawChatrooms, selfUserId]
  );

  return <TileList data={chatrooms} onTilePress={onTilePress} />;
};

export default MatchesList;
