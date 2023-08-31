import type { MessageBase } from './MessageBase';
import type { Media } from '../Content';
import type { Reaction } from '../MessageMeta';
import { Compliment } from '@types';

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
  reply: TextMessage | MediaMessage | MatchUserActionMessage;
  senderId: number;
  type: 'mediaReply';
}

interface ReplyTextMessage extends Omit<TextMessage, 'type'> {
  reply: TextMessage | MediaMessage | MatchUserActionMessage;
  senderId: number;
  type: 'textReply';
}

interface MatchUserActionMessage extends MessageBase {
  senderId: number;
  type: 'matchUserAction';
  meta: {
    matchUserActions: {
      compliments: Compliment[];
      isSuperliked: boolean;
    };
  };
  reactions: Reaction[];
  // reply: TextMessage;
  content: string;
}

type UserSentMessage =
  | MediaMessage
  | ReplyMediaMessage
  | TextMessage
  | ReplyTextMessage
  | MatchUserActionMessage;

export type {
  MediaMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
  UserSentMessage,
  MatchUserActionMessage,
};
