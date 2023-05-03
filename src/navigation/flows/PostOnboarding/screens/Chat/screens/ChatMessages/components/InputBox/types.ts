import type { ReactElement, ReactNode } from 'react';

import type {
  ChatRoom,
  MediaMessage,
  ReplyMediaMessage,
  UserSentMessage,
} from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  selfUserId: number;
}

export interface TextInputBoxProps {
  children?: ReactNode;
  otherRenderedMessageOptions?: ReactElement;
  onSend: (message: string) => void;
}

export interface ImageSendButtonProps {
  onSend: (localImagePath: string) => void;
}

export interface GifSendButtonProps extends Props {
  reply?: UserSentMessage;
  onSend: (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    message: MediaMessage | ReplyMediaMessage;
  }) => void;
}
