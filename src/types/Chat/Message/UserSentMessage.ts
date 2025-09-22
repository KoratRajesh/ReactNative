import { Compliment } from '@types';
import type { Media } from '../Content';
import type { MessageBase } from './MessageBase';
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
  linkPreviewInfo?: {
    url: string;
    linkTitle: string;
    siteName: string;
    linkDesc: string;
    linkImg: string;
    linkFavicon: string | undefined;
  };
}

interface ReplyMediaMessage extends Omit<MediaMessage, 'type'> {
  reply: TextMessage | MediaMessage | MatchUserActionMessage;
  senderId: number;
  type: 'mediaReply';
}

interface ReplyTextMessage extends Omit<TextMessage, 'type'> {
  reply: TextMessage | MediaMessage | MatchUserActionMessage | POVReplyMessage;
  senderId: number;
  type: 'textReply';
}

interface AIGiftNudge extends MessageBase {
  type: 'aiGiftNudge';
  content: { text: string | null };
}

interface AIGiftMessage extends MessageBase {
  senderId: number;
  type: 'aiGift';
  meta: {
    aiGift: {
      itemUrl: string;
      itemGroupType: string;
    };
  };
  reactions: Reaction[];
  // reply: TextMessage;
  content: string;
}

interface MatchUserActionMessage extends MessageBase {
  senderId: number;
  type: 'matchUserAction';
  meta: {
    matchUserActions: {
      compliments: Compliment[];
      isSuperliked: boolean;
      pokeNote?: string | null;
    };
  };
  reactions: Reaction[];
  // reply: TextMessage;
  content: string;
}

interface LinkActionMessage extends MessageBase {
  senderId: number;
  type: 'clickableLink';
  meta: {
    linkText: string;
    linkUrl: string;
    successUrl?: string;
  };
  reactions: Reaction[];
  content: string;
  images: Media[];
}

interface POVReplyMessage extends MessageBase {
  senderId: number;
  type: 'povReply';
  meta: {
    povMessageId: string;
    memeIndex: number;
    contentUrl: string;
    predictionText: string;
  };
  reactions: Reaction[];
  content: string | Media[];
}

interface CsQueryInitiationMessage extends MessageBase {
  type: 'csQueryInitiation';
  senderId: number;
  content: string;
}

type UserSentMessage =
  | MediaMessage
  | ReplyMediaMessage
  | TextMessage
  | AIGiftMessage
  | ReplyTextMessage
  | MatchUserActionMessage
  | LinkActionMessage
  | POVReplyMessage
  | CsQueryInitiationMessage;

export type {
  MediaMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
  AIGiftMessage,
  UserSentMessage,
  MatchUserActionMessage,
  LinkActionMessage,
  AIGiftNudge,
  POVReplyMessage,
  CsQueryInitiationMessage,
};
