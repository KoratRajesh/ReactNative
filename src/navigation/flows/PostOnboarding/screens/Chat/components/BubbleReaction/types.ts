import type { ChatRoom, Reaction, UserSentMessage } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  canUnreact: boolean;
  messageId: UserSentMessage['messageId'];
  reactionId: Reaction['reactionId'];
}
