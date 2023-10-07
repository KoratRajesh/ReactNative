import { transformRawChatRoom } from '../../utils';

import type { MnOChatRoom } from '../types';
import type { ChatRoomRaw } from '@types';

const parseMnOChatRoom = (chatRoomRaw: ChatRoomRaw) => {
  if (
    chatRoomRaw.doc_type !== 'GOLDEN_MATCH' &&
    chatRoomRaw.doc_type !== 'MATCH' &&
    chatRoomRaw.doc_type !== 'OUTREACH'
  ) {
    console.log(chatRoomRaw.doc_type);
    throw new Error('Only matches and outreach chatrooms (raw) can be parsed.');
  }

  let parsedChatRoom: MnOChatRoom | null = null;
  switch (chatRoomRaw.doc_type) {
    case 'GOLDEN_MATCH':
      parsedChatRoom = transformRawChatRoom(chatRoomRaw, 'GOLDEN_MATCH');
      break;
    case 'MATCH':
      parsedChatRoom = transformRawChatRoom(chatRoomRaw, 'MATCH');
      break;
    case 'OUTREACH':
      parsedChatRoom = transformRawChatRoom(chatRoomRaw, 'OUTREACH');
      break;
  }

  return parsedChatRoom;
};

export default parseMnOChatRoom;
