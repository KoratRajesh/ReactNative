import type { ChatRoom } from '@types';

const sortChatRoomList = (chatRoomList: ChatRoom[]) => {
  if (!Array.isArray(chatRoomList)) {
    throw new Error('chatRoomList must be an array');
  }

  return chatRoomList.sort((firstChatRoom, secondChatRoom) => {
    // Prioritize "OUTREACH" chatroom
    if (firstChatRoom.type === 'OUTREACH') return -1;
    if (secondChatRoom.type === 'OUTREACH') return 1;

    const firstRoomTimestamp =
      firstChatRoom.lastMessageDetails?.updatedAt ?? firstChatRoom.createdOn;
    const secondRoomTimestamp =
      secondChatRoom.lastMessageDetails?.updatedAt ?? secondChatRoom.createdOn;

    return secondRoomTimestamp - firstRoomTimestamp;
  });
};

export default sortChatRoomList;
