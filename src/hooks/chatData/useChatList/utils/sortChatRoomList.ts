import type {
  CustomerSupportChatRoom,
  FriendChatRoom,
  GoldenMatchChatRoom,
  MatchChatRoom,
  OutreachChatRoom,
} from '@types';

type List = Array<
  | CustomerSupportChatRoom
  | FriendChatRoom
  | GoldenMatchChatRoom
  | MatchChatRoom
  | OutreachChatRoom
>;

const sortChatRoomList = (chatRoomList: List) => {
  const sortedList = chatRoomList.sort((firstChatRoom, secondChatRoom) => {
    const firstRoomTimestamp =
      firstChatRoom.lastMessageDetails?.updatedAt ?? firstChatRoom.createdOn;
    const secondRoomTimestamp =
      secondChatRoom.lastMessageDetails?.updatedAt ?? secondChatRoom.createdOn;

    return secondRoomTimestamp - firstRoomTimestamp;
  });

  return sortedList;
};

export default sortChatRoomList;
