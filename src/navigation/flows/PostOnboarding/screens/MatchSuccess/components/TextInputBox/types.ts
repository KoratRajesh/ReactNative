import type { ChatRoom } from '@types';

export interface Props {
  chatRoomId: string;
  matchName: string;
  onSendSuccess: () => void;
}

export interface BaseTextInputBoxProps {
  chatRoomId: ChatRoom['chatRoomId'];
  selfUserId: number;
  onFocus?: () => void;
  onSendSuccess?: () => void;
}
