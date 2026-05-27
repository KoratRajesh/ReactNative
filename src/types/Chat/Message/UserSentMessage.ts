import { Compliment } from '@types';
import type { Media } from '../Content';
import type { MessageBase } from './MessageBase';
import type { Reaction } from '../MessageMeta';
import { SectionType } from '@api/v1';

interface MediaMessage extends MessageBase {
  content: Media[];
  reactions: Reaction[];
  senderId: number;
  type: 'media';
  postId?: number;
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
interface ProfileSectionReplyMessage extends MessageBase {
  type: 'profileSectionReply';
  senderId: number;
  content: string;
  meta: ProfileSectionReplyMeta;
  reactions: Reaction[];
}

interface ProfileSectionReplyMeta {
  section: SectionType;
  complimentedOnAsset: {
    id: number;
    url?: string;
    thumbnail_url?: string;
    content_type?: string;
    meta?: {
      prompt: string;
      bio: string;
    };
  };
  meta?: ProfileSectionMeta;
}

interface ProfileSectionMeta {
  povMemes?: {
    card_type: 'compatible_tags' | 'common_insights' | 'schmooze_predicts';
    compatible_tags?: {
      tags: string[];
      header: string;
    };
    common_insights?: {
      id: number;
      url?: string;
      thumbnail_url?: string;
      prompt: string;
      content_type?: string;
    };
    schmooze_predicts?: {
      id: number;
      url?: string;
      thumbnail_url?: string;
      prompt: string;
      prompt_header: string;
      content_type?: string;
    };
  };
  photoDump?: {
    id?: number;
    url: string;
    thumbnailUrl?: string;
    caption?: string;
  };
  prompts?: {
    prompt: string;
    bio: string;
  };
  watchlist?: {
    id?: number;
    url: string;
    name?: string;
  };
  artists?: {
    id?: number;
    url: string;
    name?: string;
  };
  ugcMemes?: {
    id?: number;
    url: string;
    thumbnailUrl?: string;
    contentType?: string;
  };
  userMemeInsights?: {
    insightText: string;
    highlightWords: string[];
    pattern: string;
    graphic: string;
    gradient: string[];
    id: number;
    isMothersDayInsight?: boolean;
    promptId?: number;
    source?: string;
  };
  userInterests?: {
    interests: {
      categoryId: number;
      id: number;
      displayName: string;
    }[];
  };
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
  | CsQueryInitiationMessage
  | ProfileSectionReplyMessage;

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
  ProfileSectionReplyMessage,
  ProfileSectionReplyMeta,
  ProfileSectionMeta,
};
