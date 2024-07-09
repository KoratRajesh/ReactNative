import type {
  ChatRoom,
  MediaMessage,
  ReplyMediaMessage,
  UserSentMessage,
} from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  selfUserId: number;
  scrollToBottom?: () => void;
  isBotChatroom?: boolean;
  conversationId?: string;
  botType?: string;
  onSendMessage?: () => void;
}

export interface GifSendButtonProps extends Props {
  reply?: UserSentMessage;
  onSend: (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    message: MediaMessage | ReplyMediaMessage;
  }) => void;
}
