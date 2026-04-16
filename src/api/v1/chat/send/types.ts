import type {
  AIGiftMessage,
  AskAQuestionMessage,
  IceBreakerMessage,
  MediaRaw,
  ProfileSectionReplyMessage,
  UserSentMessage,
} from '@types';

import type { EmptyObject } from 'type-fest';
import { SectionType } from '@api/v1/match-assistant';

/********************** SEND MESSAGE API **********************/

type ContentTypeRaw =
  | 'media'
  | 'text'
  | 'NA'
  | 'pov_reply'
  | 'profile_section_reply';

type MetaTypeRaw =
  | 'ask_a_question'
  | 'icebreaker'
  | 'reply'
  | 'ai_gift'
  | 'pov_reply'
  | 'profile_section_reply';

type SendMessageAPIMessage =
  | UserSentMessage
  | AskAQuestionMessage
  | IceBreakerMessage
  | AIGiftMessage
  | ProfileSectionReplyMessage;

interface SendMessageAPIRawPayload {
  chatroom_id: string;
  content: {
    text: string | null;
    media: MediaRaw[];
  };
  content_type: ContentTypeRaw;
  message_id: string;
  meta?: Partial<{
    // TODO: Add ask a question and icebreaker.
    icebreaker: {
      data?: string;
      section: string;
      image_url?: string;
    };
    reply: { parent_message_id: string };
    ai_gift: {
      item_group_type: string;
      item_url: string;
    };
    pov_reply: {
      pov_message_id: string;
      meme_index: number;
      content_url: string;
      prediction_text: string;
    };
    profile_section_reply: ProfileSectionReplyMetaRaw;
  }>;
  meta_type?: MetaTypeRaw;
  type: ContentTypeRaw | MetaTypeRaw;
  conversation_id?: string;
  bot_type?: string;
  appside_timestamp?: number;
  sender_seq_num?: number;
}

export interface ProfileSectionReplyMetaRaw {
  section: SectionType;
  complimented_on_asset: {
    id: number;
    url?: string;
    thumbnail_url?: string;
    content_type?: string;
    meta?: {
      prompt: string;
      bio: string;
    };
  };
  meta?: {
    pov_memes?: {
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
    photo_dump?: {
      id?: number;
      url: string;
      thumbnail_url?: string;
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
    ugc_memes?: {
      id?: number;
      url: string;
      thumbnail_url?: string;
      content_type?: string;
    };
    user_meme_insights?: {
      insight_text: string;
      highlight_words: string[];
      pattern: string;
      graphic: string;
      gradient: string[];
      id: number;
      is_mothers_day_insight?: boolean;
      prompt_id?: number;
      source?: string;
    };
    user_interests?: {
      interests: {
        category_id: number;
        id: number;
        display_name: string;
      }[];
    };
  };
}

type SendMessageAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  chatRoomId: string;
  message: SendMessageAPIMessage;
  isRetry?: boolean;
  conversationId?: string;
  botType?: string;
};

type SendMessageAPIResponse = {
  success: boolean;
  data: {
    msg_failure_reason: string;
    purchased_items_details?: {
      items_allocated: {
        thuglife_specs: number;
        crown: number;
        tea: number;
        candle: number;
        notebook: number;
        tissue_box: number;
        chocolate: number;
      };
      items_available: {
        thuglife_specs: number;
        crown: number;
        tea: number;
        candle: number;
        notebook: number;
        tissue_box: number;
        chocolate: number;
      };
    };
  };
};

/********************** SEND REACTION API **********************/

interface SendReactionAPIRawPayload {
  chatroom_id: string;
  message_id: string;
  reaction: string;
  reference_meta: EmptyObject;
}

type SendReactionAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  chatRoomId: string;
  messageId: string;
  reaction: string;
};

type SendReactionAPIResponse = { success: boolean };

type SendGenieMessageParams = {
  chatroom_id: string;
  message: GenieMessageModel;
  message_type: BotType;
  parent_message_id?: string;
  message_id: string;
  other_user_id: number;
};
type BotType =
  | 'EXPLAIN_MESSAGE'
  | 'CONVERSATION_STARTER'
  | 'PERSONALISED_MESSAGE'
  | 'REPLY_MESSAGE'
  | 'IMAGE_MESSAGE'
  | 'TEXT_MESSAGE'
  | 'CONVERSATION_STARTER_V2'
  | 'TEXT'
  | 'TEXT_REPLY'
  | 'PROFILE_SUMMARY'
  | 'FREE_TEXT'
  | 'FREE_TEXT_REPLY'
  | 'DATE_IDEAS';

type GenieMessageModel = {
  messageId: string;
  messageType: BotType;
  createdAt: number;
  updatedAt: number;
  content: {
    header: string;
    sectionType?: string;
    messages: { text: string; subHeader: string; suggestionId?: string }[];
    media?: {
      imageUrl: string;
      imageCaption: string;
    }[];
    about?: string[];
    into?: string[];
    impress?: string[];
    commonGround?: string[];
    tabs?: {
      tabName: string;
      messages: { text: string; subHeader: string; suggestionId?: string }[];
    }[];
    casual: string[];
    adventure: string[];
    vibe: string[];
    heading?: {
      firstName?: string;
      age?: number;
      isVerified?: boolean;
    };
  };
  sender: number;
  appsideTimestamp?: number;
  senderSeqNum?: number;
  parentMessageId: string;
  matchChatRoomId?: string;
  chatroomId?: string;
  conversationId?: string;
  otherUserId: number;
  retryCount?: number;
  requestId?: string;
  responseGroupId?: string;
  groupClass?: string;
  type?: string;
  time?: number;
};
type CreateGenieChatRoomParams = {
  matchChatRoomId: string;
};
type RetryMessageParams = GenieMessageModelRaw & {
  retry_message_id: string;
  retry_for_group_id?: string;
  request_id?: string;
};

type GenieMessageActionParams = {
  suggestion_id: string;
  response_group_id: string;
  request_id: string;
  sent_status: string;
  sent_word_similarity_score: number;
  sent_message_id: string;
  match_chatroom_id: string;
  other_user_id: number;
};

type CreateGenieChatRoomResponse = {
  success: boolean;
  data: {
    chatroom_id: string;
  };
};

type GenieMessageModelRaw = {
  message_id: string;
  message_type: BotType;
  created_at: number;
  updated_at: number;
  request_id?: string;
  appside_timestamp?: number;
  sender_seq_num?: number;
  content: {
    header: string;
    media?: {
      image_url: string;
      image_caption: string;
    }[];
    section_type?: string;
    messages: [
      {
        text: string;
        sub_header: string;
        suggestion_id?: string;
      }
    ];
    casual: string[];
    adventure: string[];
    vibe: string[];
    about?: string[];
    into?: string[];
    impress?: string[];
    common_ground?: string[];
    tabs?: {
      tab_name: string;
      messages: { text: string; sub_header: string; suggestion_id?: string }[];
    }[];
    heading?: {
      first_name?: string;
      age?: number;
      is_verified?: boolean;
    };
  };
  sender: number;
  parent_message_id: string;
  match_chatroom_id?: string;
  chatroom_id?: string;
  response_group_id?: string;
  group_class?: string;
  conversation_id?: string;
  other_user_id: number;
  retry_count?: number;
};
export {
  ContentTypeRaw,
  MetaTypeRaw,
  SendMessageAPIMessage,
  SendMessageAPIPayload,
  SendMessageAPIRawPayload,
  SendMessageAPIResponse,
  SendReactionAPIPayload,
  SendReactionAPIRawPayload,
  SendReactionAPIResponse,
  SendGenieMessageParams,
  CreateGenieChatRoomParams,
  GenieMessageActionParams,
  CreateGenieChatRoomResponse,
  GenieMessageModel,
  GenieMessageModelRaw,
  BotType,
  RetryMessageParams,
};
