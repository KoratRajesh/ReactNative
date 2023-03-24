import type { ChatRoom } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  selfUserId: number;
  onFocus?: () => void;
  onSendSuccess?: () => void;
}
