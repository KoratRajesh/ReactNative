import { SectionType } from '@api/v1';
import type {
  ChatRoom,
  MediaMessage,
  POVReplyMessage,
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
  leftIcon?: ReactNode;
  onSendMessage?: () => void;
  onPressChatAssistant?: () => void;
  onShowKeyboard?: () => void;
  onHideKeyboard?: () => void;
  prefilledInput?: string;
  profileSectionReply?: { section: SectionType; mediaUrl?: string };
  onClearProfileSctionReply: () => void;
  hideAIAssistant?: boolean;
}

export interface GifSendButtonProps extends Props {
  reply?: UserSentMessage;
  onSend: (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    message: MediaMessage | ReplyMediaMessage | POVReplyMessage;
  }) => void;
}
