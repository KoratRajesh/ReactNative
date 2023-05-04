import type { ChatRoom, Reaction, UserSentMessage } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  isLiked: boolean;
  messageId: UserSentMessage['messageId'];
  reactionId?: Reaction['reactionId'] | null;
  onToggle: () => void;
}
