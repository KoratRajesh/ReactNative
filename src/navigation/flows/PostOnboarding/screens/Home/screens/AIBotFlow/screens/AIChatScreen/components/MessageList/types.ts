import type { ChatRoom, DateStampMessage, Message } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserName?: string;
  selfId: number;
  avatarUrl: string;
  lastReadTime: number;
  botType: string;
  onPressGift: () => void;
  conversationId: string;
  scrollToIndexOrOffset: ({
    index,
    offset,
  }: {
    index?: number;
    offset?: number;
  }) => void;
}
