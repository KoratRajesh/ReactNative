import type {
  SendMessageAPIPayload,
  SendMessageAPIRawPayload,
  SendMessageAPIResponse,
  SendReactionAPIPayload,
  SendReactionAPIRawPayload,
  SendReactionAPIResponse,
} from './types';
import { fetcher, getHeaders } from '../../../utils';
import {
  getRawContentType,
  getRawMetaType,
  parseContent,
  parseMeta,
} from './utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const PATH_PREFIX = '/v1/chat/send';

const sendMessage = async ({
  abortSignal,
  authToken,
  chatRoomId,
  message,
  isRetry,
}: SendMessageAPIPayload): Promise<
  SendMessageAPIResponse['data'] | undefined
> => {
  const contentType =
    message.type === 'profileSectionReply'
      ? 'text'
      : message.type === 'povReply'
      ? typeof message.content === 'string'
        ? 'text'
        : 'media'
      : getRawContentType(message.type);
  const metaType = getRawMetaType(message.type);

  const payload: SendMessageAPIRawPayload = {
    chatroom_id: chatRoomId,
    content: parseContent(message),
    content_type: contentType,
    message_id: message.messageId,
    meta: parseMeta(message),
    meta_type: metaType,
    type: metaType ?? contentType,
    sender_seq_number: message.senderSeqNumber || 0,
    appside_timestamp:
      Date.now() -
      (primitiveStorage.getNumber(MetaInfoStorageKeys.ServerTimestampDelta) ??
        0),
  };
  if (isRetry) {
    payload['created_at'] = message.createdAt;
    payload['updated_at'] = Date.now();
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
