import type { EmptyObject } from 'type-fest';

import type {
  AskAQuestionMessage,
  IceBreakerMessage,
  MediaRaw,
  ReactionValue,
  UserSentMessage,
} from '@types';

/********************** SEND MESSAGE API **********************/

type ContentTypeRaw = 'media' | 'text' | 'NA';
type MetaTypeRaw = 'ask_a_question' | 'icebreaker' | 'reply';

type SendMessageAPIMessage =
  | UserSentMessage
  | AskAQuestionMessage
  | IceBreakerMessage;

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
  }>;
  meta_type?: MetaTypeRaw;
  type: ContentTypeRaw | MetaTypeRaw;
}

type SendMessageAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  chatRoomId: string;
  message: SendMessageAPIMessage;
  isRetry?: boolean;
};

type SendMessageAPIResponse = {
  success: boolean;
  data: {
    msg_failure_reason: string;
  };
};

/********************** SEND REACTION API **********************/

interface SendReactionAPIRawPayload {
  chatroom_id: string;
  message_id: string;
  reaction: ReactionValue;
  reference_meta: EmptyObject;
}

type SendReactionAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  chatRoomId: string;
  messageId: string;
  reaction: ReactionValue;
};

type SendReactionAPIResponse = { success: boolean };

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
};
