import * as Crypto from 'expo-crypto';

import type { Args, MediaMessageArgs, ReplyMediaMessageArgs } from './types';
import type { Media, MediaMessage, ReplyMediaMessage } from '@types';

function createMediaMessage(data: MediaMessageArgs): MediaMessage;
function createMediaMessage(data: ReplyMediaMessageArgs): ReplyMediaMessage;
function createMediaMessage(data: Args): MediaMessage | ReplyMediaMessage {
  const creationTime = Date.now();
  const messageId = Crypto.randomUUID();

  const { content, ...remainingData } = data;

  const transformedContent = content.map((mediaItem) => {
    if (mediaItem.type === 'gif') {
      return {
        ...(mediaItem as Media<'gif'>),
        type: 'gif',
        isDeleted: false,
      } satisfies Media<'gif'>;
    } else {
      return {
        ...mediaItem,
        type: 'image',
        isDeleted: false,
      } satisfies Media<'image'>;
    }
  });

  if (data.type === 'mediaReply') {
    return {
      ...remainingData,
      messageId,
      content: transformedContent,
      createdAt: creationTime,
      isDeleted: false,
      reactions: [],
      sendStatus: 'sending',
      updatedAt: creationTime,
    };
  }

  return {
    ...remainingData,
    messageId,
    content: transformedContent,
    createdAt: creationTime,
    isDeleted: false,
    reactions: [],
    sendStatus: 'sending',
    updatedAt: creationTime,
  };
}

export default createMediaMessage;
