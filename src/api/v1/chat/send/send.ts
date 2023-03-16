import {
  getRawContentType,
  getRawMetaType,
  parseContent,
  parseMeta,
} from './utils';
import { fetcher, getHeaders } from '../../../utils';

import type {
  SendAnswerAPIPayload,
  SendAnswerAPIRawPayload,
  SendAnswerAPIResponse,
  SendMessageAPIPayload,
  SendMessageAPIRawPayload,
  SendMessageAPIResponse,
  SendReactionAPIPayload,
  SendReactionAPIRawPayload,
  SendReactionAPIResponse,
} from './types';

const PATH_PREFIX = '/v1/chat/send';
const ANSWER_PATH_PREFIX = '/v1/chat/ask-a-question/answer';
const sendMessage = async ({
  abortSignal,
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

  const { success } = await fetcher<SendMessageAPIResponse>(`${PATH_PREFIX}`, {
    body: JSON.stringify(payload),
    headers: getHeaders({ authToken }),
    method: 'POST',
    signal: abortSignal,
  });

  if (!success) {
    throw new Error(
      `
      Failed to send message in chatroom ${chatRoomId}:
      ${JSON.stringify(message)}
      `
    );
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

const sendAnswer = async ({
  answer,
  messageId,
  chatroomId,
  authToken,
}: SendAnswerAPIPayload) => {
  const payload: SendAnswerAPIRawPayload = {
    answer,
    message_id: messageId,
    chatroom_id: chatroomId,
  };

  const { success } = await fetcher<SendAnswerAPIResponse>(
    `${ANSWER_PATH_PREFIX}`,
    {
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );
  if (!success) {
    throw new Error(
      `
      Failed to send answer for messageId ${messageId} in chatroom ${chatroomId}
      `
    );
  }
};

export { sendMessage, sendReaction, sendAnswer };
