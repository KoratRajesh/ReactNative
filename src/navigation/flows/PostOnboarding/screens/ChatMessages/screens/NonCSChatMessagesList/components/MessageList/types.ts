import type { ChatRoom, DateStampMessage, Message } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserName?: string;
  selfId: number;
  avatarUrl: string;
  lastReadTime: number;
  focusInput: () => void;
  scrollToBottom?: () => void;
  isReadReceiptEnabled: boolean;
}
