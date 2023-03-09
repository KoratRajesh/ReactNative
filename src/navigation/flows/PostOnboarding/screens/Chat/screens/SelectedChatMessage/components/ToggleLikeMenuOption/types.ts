import type { Reaction } from '@types';

export interface Props {
  chatRoomId: string;
  isLiked: boolean;
  messageId: string;
  reactionId?: Reaction['reactionId'] | null;
  onToggle: () => void;
}
