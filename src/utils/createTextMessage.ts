import * as Crypto from 'expo-crypto';

import type { ReplyTextMessage, TextMessage } from '@types';

type TextMessageArgs = Pick<
  TextMessage,
  'content' | 'senderId' | 'type' | 'senderMeta'
>;
type ReplyTextMessageArgs = Pick<
  ReplyTextMessage,
  'content' | 'reply' | 'senderId' | 'type' | 'senderMeta'
>;
type Args = ReplyTextMessageArgs | TextMessageArgs;

function createTextMessage(data: ReplyTextMessageArgs): ReplyTextMessage;
function createTextMessage(data: TextMessageArgs): TextMessage;
function createTextMessage(data: Args): ReplyTextMessage | TextMessage {
  const creationTime = Date.now();
  const messageId = Crypto.randomUUID();

  if (data.type === 'textReply') {
    return {
      ...data,
      messageId,
      createdAt: creationTime,
      isDeleted: false,
      reactions: [],
      sendStatus: 'sending',
      updatedAt: creationTime,
    };
  }

  return {
    ...data,
    messageId,
    createdAt: creationTime,
    isDeleted: false,
    reactions: [],
    sendStatus: 'sending',
    updatedAt: creationTime,
  };
}

export default createTextMessage;
