import type { ChatRoom, UserSentMessage } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  messageId: UserSentMessage['messageId'];
  onDelete: () => void;
  isNotSent: boolean;
  isCommunityChat?: boolean;
}
