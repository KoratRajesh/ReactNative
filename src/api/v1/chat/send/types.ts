import type {
  AIGiftMessage,
  AskAQuestionMessage,
  IceBreakerMessage,
  MediaRaw,
  UserSentMessage,
} from '@types';

import type { EmptyObject } from 'type-fest';

/********************** SEND MESSAGE API **********************/

type ContentTypeRaw = 'media' | 'text' | 'NA' | 'pov_reply';
type MetaTypeRaw =
  | 'ask_a_question'
  | 'icebreaker'
  | 'reply'
  | 'ai_gift'
  | 'pov_reply';

type SendMessageAPIMessage =
  | UserSentMessage
  | AskAQuestionMessage
  | IceBreakerMessage
  | AIGiftMessage;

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
  }>;
  meta_type?: MetaTypeRaw;
  type: ContentTypeRaw | MetaTypeRaw;
  conversation_id?: string;
  bot_type?: string;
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
  | 'REPLY_MESSAGE';
type GenieMessageModel = {
  messageId: string;
  messageType: BotType;
  createdAt: number;
  updatedAt: number;
  content: {
    header: string;
    sectionType?: string;
    messages: { text: string; subHeader: string }[];
  };
  sender: number;
  parentMessageId: string;
  matchChatRoomId?: string;
  chatroomId?: string;
  conversationId?: string;
  otherUserId: number;
  retryCount?: number;
};
type CreateGenieChatRoomParams = {
  matchChatRoomId: string;
};
type RetryMessageParams = GenieMessageModelRaw & {
  retry_message_id: string;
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
  content: {
    header: string;
    section_type?: string;
    messages: [
      {
        text: string;
        sub_header: string;
      }
    ];
  };
  sender: number;
  parent_message_id: string;
  match_chatroom_id?: string;
  chatroom_id?: string;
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
  CreateGenieChatRoomResponse,
  GenieMessageModel,
  GenieMessageModelRaw,
  BotType,
  RetryMessageParams,
};
