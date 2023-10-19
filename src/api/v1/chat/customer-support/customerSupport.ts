import { getRawContentType, parseContent } from './utils';
import { fetcher, getHeaders } from '../../../utils';

import type {
  GetCSChatRoomIdPayload,
  GetCSChatRoomIdResponse,
  SendCSMessageAPIPayload,
  SendCSMessageAPIRawPayload,
  SendCSMessageAPIResponse,
} from './types';

const PATH_PREFIX = '/v1/chat/customer-support';

const sendCSMessage = async ({
  abortSignal,
  authToken,
  chatRoomId,
  message,
  sentFrom,
}: SendCSMessageAPIPayload) => {
  const contentType = getRawContentType(message.type);

  const payload: SendCSMessageAPIRawPayload = {
    chatroom_id: chatRoomId,
    content: parseContent(message),
    content_type: contentType,
    message_id: message.messageId,
    type: contentType,
    source_meta: { sent_from: sentFrom },
  };

  const { success } = await fetcher<SendCSMessageAPIResponse>(
    `${PATH_PREFIX}/send`,
    {
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      method: 'POST',
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error(
      `
      Failed to send message in CS chatroom ${chatRoomId}:
      ${JSON.stringify(message)}
      `
    );
  }
};

const getCSChatRoomId = async ({
  abortSignal,
  authToken,
}: GetCSChatRoomIdPayload) => {
  const {
    data: { chatroom_id },
  } = await fetcher<GetCSChatRoomIdResponse>(`${PATH_PREFIX}/chatroom`, {
    headers: getHeaders({ authToken }),
    signal: abortSignal,
  });

  return chatroom_id;
};

export { sendCSMessage, getCSChatRoomId };
