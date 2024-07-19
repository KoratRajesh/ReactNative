import type {
  ChatRoom,
  MediaMessage,
  ReplyMediaMessage,
  UserSentMessage,
} from '@types';
import { ReactNode } from 'react';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  selfUserId: number;
  scrollToBottom?: () => void;
  isBotChatroom?: boolean;
  conversationId?: string;
  botType?: string;
  isGiftEnabled?: boolean;
  leftIcon?: ReactNode;
  onSendMessage?: () => void;
  onPressGift?: () => void;
}

export interface GifSendButtonProps extends Props {
  reply?: UserSentMessage;
  onSend: (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    message: MediaMessage | ReplyMediaMessage;
  }) => void;
}

export type AiInputRef = {
  focus: () => void;
};
