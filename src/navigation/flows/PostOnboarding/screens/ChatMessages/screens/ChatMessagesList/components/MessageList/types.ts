import type {
  ChatRoom,
  DateStampMessage,
  MatchProfile,
  Message,
  UserProfile,
} from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserDetails?: MatchProfile;
  selfDetails?: UserProfile;
}
