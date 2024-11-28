import type { ChatRoomRaw } from '@types';
import type { MnOChatRoom } from '../types';
import { transformRawChatRoom } from '../../utils';

const parseMnOChatRoom = (chatRoomRaw: ChatRoomRaw) => {
  if (
    chatRoomRaw.doc_type !== 'GOLDEN_MATCH' &&
    chatRoomRaw.doc_type !== 'MATCH' &&
    chatRoomRaw.doc_type !== 'OUTREACH' &&
    chatRoomRaw.doc_type !== 'EXTERNAL' &&
    chatRoomRaw.doc_type !== 'REWARDS'
  ) {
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
    case 'EXTERNAL':
      parsedChatRoom = transformRawChatRoom(chatRoomRaw, 'EXTERNAL');
      break;
    case 'REWARDS':
      parsedChatRoom = transformRawChatRoom(chatRoomRaw, 'REWARDS');
      break;
  }

  return parsedChatRoom;
};

export default parseMnOChatRoom;
