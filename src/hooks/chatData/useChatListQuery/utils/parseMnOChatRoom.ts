import type { ChatRoomRaw } from '@types';
import type { MnOChatRoom } from '../types';
import { transformRawChatRoom } from '../../utils';
import { convertKeysToCamel } from '@utils/utility';

const parseMnOChatRoom = (chatRoomRaw: ChatRoomRaw) => {
  if (
    chatRoomRaw.doc_type !== 'GOLDEN_MATCH' &&
    chatRoomRaw.doc_type !== 'MATCH' &&
    chatRoomRaw.doc_type !== 'OUTREACH' &&
    chatRoomRaw.doc_type !== 'EXTERNAL' &&
    chatRoomRaw.doc_type !== 'REWARDS'
  ) {
    if (chatRoomRaw.doc_type === 'BFF_MATCH') {
      return transformRawChatRoom(chatRoomRaw, 'FRIEND');
    } else if (chatRoomRaw.doc_type === 'CUSTOMER_SUPPORT') {
      return transformRawChatRoom(chatRoomRaw, 'CUSTOMER_SUPPORT');
    }
    return convertKeysToCamel(chatRoomRaw);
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
