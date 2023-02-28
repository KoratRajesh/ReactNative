import type { MessageBase } from './MessageBase';
import type { Media } from '../Content';
import type { Reaction } from '../MessageMeta';

interface MediaMessage extends MessageBase {
  content: Media[];
  reactions: Reaction[];
  senderId: number;
  type: 'media';
}

interface TextMessage extends MessageBase {
  content: string;
  reactions: Reaction[];
  senderId: number;
  type: 'text';
}

interface ReplyMediaMessage extends Omit<MediaMessage, 'type'> {
  reply: TextMessage | MediaMessage;
  senderId: number;
  type: 'mediaReply';
}

interface ReplyTextMessage extends Omit<TextMessage, 'type'> {
  reply: TextMessage | MediaMessage;
  senderId: number;
  type: 'textReply';
}

type UserSentMessage =
  | MediaMessage
  | ReplyMediaMessage
  | TextMessage
  | ReplyTextMessage;

export type {
  MediaMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
  UserSentMessage,
};
