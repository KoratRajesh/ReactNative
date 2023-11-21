import {
  getRawContentType,
  getRawMetaType,
  parseContent,
  parseMeta,
} from './utils';
import { fetcher, getHeaders } from '../../../utils';

import type {
  SendMessageAPIPayload,
  SendMessageAPIRawPayload,
  SendMessageAPIResponse,
  SendReactionAPIPayload,
  SendReactionAPIRawPayload,
  SendReactionAPIResponse,
} from './types';

const PATH_PREFIX = '/v1/chat/send';

const sendMessage = async ({
  abortSignal,
  authToken,
  chatRoomId,
  message,
  isRetry,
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
  if (isRetry) {
    payload['created_at'] = message.createdAt;
    payload['updated_at'] = message.createdAt + 1;
  }

  const { success, data } = await fetcher<SendMessageAPIResponse>(
    `${PATH_PREFIX}`,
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
      Failed to send message in chatroom ${chatRoomId}:
      ${JSON.stringify(message)}
      `
    );
  }
  if (data) {
    return data;
  }
};

const sendReaction = async ({
  abortSignal,
  authToken,
  chatRoomId,
  messageId,
  reaction,
}: SendReactionAPIPayload) => {
  const payload: SendReactionAPIRawPayload = {
    reaction,
    chatroom_id: chatRoomId,
    message_id: messageId,
    reference_meta: {},
  };

  const { success } = await fetcher<SendReactionAPIResponse>(
    `${PATH_PREFIX}/reaction`,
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
      Failed to react to message ${messageId} in chatroom ${chatRoomId}.
      Reaction: ${reaction}
      `
    );
  }
};

export { sendMessage, sendReaction };
