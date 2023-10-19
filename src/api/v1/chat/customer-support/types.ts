import type {
  AskAQuestionMessage,
  IceBreakerMessage,
  MediaRaw,
  UserSentMessage,
} from '@types';

interface BasePayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

type ContentTypeRaw = 'media' | 'text' | 'NA';

type SendCSMessageAPIMessage =
  | UserSentMessage
  | AskAQuestionMessage
  | IceBreakerMessage;

interface SendCSMessageAPIRawPayload {
  source_meta: { sent_from: string };
  chatroom_id: string;
  content: {
    text: string | null;
    media: MediaRaw[];
  };
  content_type: ContentTypeRaw;
  message_id: string;
  type: ContentTypeRaw;
}

interface SendCSMessageAPIPayload extends BasePayload {
  chatRoomId: string;
  message: SendCSMessageAPIMessage;
  sentFrom: string;
}

type SendCSMessageAPIResponse = { success: boolean };

type GetCSChatRoomIdPayload = BasePayload;
interface GetCSChatRoomIdResponse {
  success: boolean;
  data: { chatroom_id: string };
}

export {
  ContentTypeRaw,
  SendCSMessageAPIMessage,
  SendCSMessageAPIPayload,
  SendCSMessageAPIRawPayload,
  SendCSMessageAPIResponse,
  GetCSChatRoomIdPayload,
  GetCSChatRoomIdResponse,
};
