import type { ChatRoom, ChatRoomUser, DateStampMessage, Message } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserDetails?: ChatRoomUser | null;
  selfDetails?: ChatRoomUser | null;
}
