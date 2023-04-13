import type { ChatRoom, DateStampMessage, Message, UserProfile } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserDetails?: UserProfile;
  selfDetails?: UserProfile;
}
