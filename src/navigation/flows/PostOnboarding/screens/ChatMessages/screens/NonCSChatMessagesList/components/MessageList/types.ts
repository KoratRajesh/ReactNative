import type { ChatRoom, DateStampMessage, MatchProfile, Message } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserDetails?: MatchProfile;
  selfId: number;
}
