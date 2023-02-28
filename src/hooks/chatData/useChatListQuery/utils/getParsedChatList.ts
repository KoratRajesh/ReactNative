import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

import parseMnOChatRoom from './parseMnOChatRoom';
import transformRawChatRoom from './transformRawChatRoom';

import type { MnOChatRoom } from '../types';
import type { ChatRoomRaw, FriendChatRoom } from '@types';

const getParsedChatList = (
  chatRoomRawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>,
  listType: 'friends' | 'matchesAndOutreach'
) => {
  if (listType === 'friends') {
    const chatRoomList: FriendChatRoom[] = [];
    chatRoomRawCollection.docs.forEach((doc) => {
      const rawChatRoom = doc.data() as ChatRoomRaw;
      const parsedChatRoom = transformRawChatRoom(rawChatRoom, 'FRIEND');
      chatRoomList.push(parsedChatRoom);
    });

    return chatRoomList;
  } else {
    const chatRoomList: MnOChatRoom[] = [];
    chatRoomRawCollection.docs.forEach((doc) => {
      const rawChatRoom = doc.data() as ChatRoomRaw;
      const parsedChatRoom = parseMnOChatRoom(rawChatRoom);
      chatRoomList.push(parsedChatRoom);
    });

    return chatRoomList;
  }
};

export default getParsedChatList;
