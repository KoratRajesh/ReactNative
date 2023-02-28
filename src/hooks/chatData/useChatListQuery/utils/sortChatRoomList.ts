import type { ChatRoom } from '@types';

const sortChatRoomList = (chatRoomList: ChatRoom[]) => {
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
