import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

import parseMnOChatRoom from './parseMnOChatRoom';
import { transformRawChatRoom } from '../../utils';

import type { MnOChatRoom } from '../types';
import type { ChatRoomRaw, FriendChatRoom } from '@types';

interface Args {
  chatRoomRawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>;
  listType: 'archived' | 'friends' | 'matchesAndOutreach' | 'deleted';
  getIsChatRoomArchived: (chatRoomRaw: ChatRoomRaw) => boolean;
  getIsChatRoomDeleted: (ChatRoomRaw: ChatRoomRaw) => boolean;
}

const getParsedChatList = ({
  chatRoomRawCollection,
  listType,
  getIsChatRoomArchived,
  getIsChatRoomDeleted,
}: Args) => {
  switch (listType) {
    case 'archived': {
      const chatRoomList: (MnOChatRoom | FriendChatRoom)[] = [];
      chatRoomRawCollection.docs.forEach((doc) => {
        const rawChatRoom = doc.data() as ChatRoomRaw;
        const isFriendChatRoom = rawChatRoom.doc_type === 'BFF_MATCH';

        const parsedChatRoom = isFriendChatRoom
          ? transformRawChatRoom(rawChatRoom, 'FRIEND')
          : parseMnOChatRoom(rawChatRoom);
        chatRoomList.push(parsedChatRoom);
      });

      return chatRoomList;
    }
    case 'friends': {
      const chatRoomList: FriendChatRoom[] = [];
      chatRoomRawCollection.docs.forEach((doc) => {
        const rawChatRoom = doc.data() as ChatRoomRaw;
        if (
          getIsChatRoomArchived(rawChatRoom) ||
          getIsChatRoomDeleted(rawChatRoom)
        ) {
          return;
        }

        const parsedChatRoom = transformRawChatRoom(rawChatRoom, 'FRIEND');
        chatRoomList.push(parsedChatRoom);
      });

      return chatRoomList;
    }
    case 'matchesAndOutreach': {
      const chatRoomList: MnOChatRoom[] = [];
      chatRoomRawCollection.docs.forEach((doc) => {
        const rawChatRoom = doc.data() as ChatRoomRaw;
        if (
          getIsChatRoomArchived(rawChatRoom) ||
          getIsChatRoomDeleted(rawChatRoom)
        ) {
          return;
        }

        const parsedChatRoom = parseMnOChatRoom(rawChatRoom);
        chatRoomList.push(parsedChatRoom);
      });

      return chatRoomList;
    }
    case 'deleted': {
      const chatRoomList: MnOChatRoom[] = [];
      chatRoomRawCollection.docs.forEach((doc) => {
        const rawChatRoom = doc.data() as ChatRoomRaw;
        if (getIsChatRoomArchived(rawChatRoom)) {
          return;
        }

        const parsedChatRoom = parseMnOChatRoom(rawChatRoom);
        chatRoomList.push(parsedChatRoom);
      });

      return chatRoomList;
    }
  }
};

export default getParsedChatList;
