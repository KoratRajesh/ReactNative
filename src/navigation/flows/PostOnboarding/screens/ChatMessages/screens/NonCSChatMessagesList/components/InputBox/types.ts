import type {
  ChatRoom,
  MediaMessage,
  POVReplyMessage,
  ReplyMediaMessage,
  UserSentMessage,
} from '@types';

import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { ReactNode } from 'react';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  selfUserId: number;
  scrollToBottom?: () => void;
  isBotChatroom?: boolean;
  conversationId?: string;
  botType?: string;
  leftIcon?: ReactNode;
  onSendMessage?: (messageId?: string, messageText?: string) => void;
  onPressChatAssistant?: () => void;
  onShowKeyboard?: () => void;
  onHideKeyboard?: () => void;
  prefilledInput?: string;
  profileSectionReply?: { meta: ProfileSectionReplyMeta };
  onMessageSend?: () => void;
  onClearProfileSctionReply: () => void;
  hideAIAssistant?: boolean;
  isEmptyChat?: boolean;
  onChangeText?: (text: string) => void;
  coachButtonVariant?: string;
  viewOnceEnabled?: boolean;
  multiplePhotosEnabled?: boolean;
}

export interface GifSendButtonProps extends Props {
  reply?: UserSentMessage;
  onSend: (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    message: MediaMessage | ReplyMediaMessage | POVReplyMessage;
  }) => void;
}
