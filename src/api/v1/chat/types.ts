import type {
  AskAQuestionMessage,
  IceBreakerMessage,
  MediaRaw,
  UserSentMessage,
} from '@types';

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
    reply: { parent_message_id: string };
  }>;
  meta_type?: MetaTypeRaw;
  type: ContentTypeRaw | MetaTypeRaw;
}

type SendMessageAPIPayload = {
  authToken: string;
  chatRoomId: string;
  message: SendMessageAPIMessage;
};

type SendMessageAPIResponse = { success: boolean };

export {
  ContentTypeRaw,
  MetaTypeRaw,
  SendMessageAPIMessage,
  SendMessageAPIPayload,
  SendMessageAPIRawPayload,
  SendMessageAPIResponse,
};
