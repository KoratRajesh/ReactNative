import type { MnOChatRoom } from '../types';
import type { FriendChatRoom } from '@types';

const reorderChatRoom = <T extends MnOChatRoom | FriendChatRoom>(
  updatedRoom: T,
  chatList: T[]
) => {
  const updatedTimestamp =
    updatedRoom.lastMessageDetails?.updatedAt ?? updatedRoom.createdOn;

  const updatedList: T[] = [];
  let isUpdatedRoomAdded = false;
  chatList.forEach((roomData) => {
    // Add the room (in current iteration) to the list if different from updated room.
    if (roomData.chatroomId !== updatedRoom.chatroomId) {
      const timestamp =
        roomData.lastMessageDetails?.updatedAt ?? roomData.createdOn;

      /**
       * Add the updated room before the current room if the updated room has a more
       * recent timestamp.
       */
      if (!isUpdatedRoomAdded && updatedTimestamp > timestamp) {
        isUpdatedRoomAdded = true;
        updatedList.push(updatedRoom);
      }

      updatedList.push(roomData);
    } else if (!isUpdatedRoomAdded) {
      isUpdatedRoomAdded = true;
      updatedList.push(updatedRoom);
    }
  });

  return updatedList;
};

export default reorderChatRoom;
