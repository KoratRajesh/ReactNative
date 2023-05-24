import type { ChatRoom } from '@types';

const sortChatRoomList = (chatRoomList: ChatRoom[]) => {
  if (chatRoomList && chatRoomList.length > 0) {
    const sortedList = chatRoomList.sort((firstChatRoom, secondChatRoom) => {
      const firstRoomTimestamp =
        firstChatRoom.lastMessageDetails?.updatedAt ?? firstChatRoom.createdOn;
      const secondRoomTimestamp =
        secondChatRoom.lastMessageDetails?.updatedAt ??
        secondChatRoom.createdOn;

      return secondRoomTimestamp - firstRoomTimestamp;
    });

    return sortedList;
  } else {
    return chatRoomList;
  }
};

export default sortChatRoomList;
