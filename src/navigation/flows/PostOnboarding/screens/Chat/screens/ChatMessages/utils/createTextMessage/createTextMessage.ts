import * as Crypto from 'expo-crypto';

import type { Args, ReplyTextMessageArgs, TextMessageArgs } from './types';
import type { ReplyTextMessage, TextMessage } from '@types';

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
