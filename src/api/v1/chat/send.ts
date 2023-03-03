import {
  getRawContentType,
  getRawMetaType,
  parseContent,
  parseMeta,
} from './utils';
import { fetcher, getHeaders } from '../../utils';

import type {
  SendMessageAPIPayload,
  SendMessageAPIRawPayload,
  SendMessageAPIResponse,
} from './types';

const PATH_PREFIX = '/v1/chat';

const sendMessage = async ({
  authToken,
  chatRoomId,
  message,
}: SendMessageAPIPayload) => {
  const contentType = getRawContentType(message.type);
  const metaType = getRawMetaType(message.type);

  const payload: SendMessageAPIRawPayload = {
    chatroom_id: chatRoomId,
    content: parseContent(message),
    content_type: contentType,
    message_id: message.messageId,
    meta: parseMeta(message),
    meta_type: metaType,
    type: metaType ?? contentType,
  };

  const { success } = await fetcher<SendMessageAPIResponse>(
    `${PATH_PREFIX}/send`,
    {
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );

  if (!success) {
    throw new Error(
      `
      Failed to send message in chatroom ${chatRoomId}:
      ${JSON.stringify(message)}
      `
    );
  }
};

export { sendMessage };
