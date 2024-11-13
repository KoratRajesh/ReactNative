import * as Crypto from 'expo-crypto';

import { getScaledImage, getVideoThumbnailUrl } from '@utils';

import type { Args, MediaMessageArgs, ReplyMediaMessageArgs } from './types';
import type { Media, MediaMessage, ReplyMediaMessage } from '@types';

function createMediaMessage(data: MediaMessageArgs): MediaMessage;
function createMediaMessage(data: ReplyMediaMessageArgs): ReplyMediaMessage;
function createMediaMessage(data: Args): MediaMessage | ReplyMediaMessage {
  const creationTime = Date.now();
  const messageId = Crypto.randomUUID();

  const { content, ...remainingData } = data;

  const transformedContent: Media[] = content.map((mediaItem) => {
    if (mediaItem.type === 'gif') {
      return {
        ...(mediaItem as Media<'gif'>),
        type: 'gif',
        isDeleted: false,
      } satisfies Media<'gif'>;
    } else if (mediaItem.type === 'image') {
      return {
        ...mediaItem,
        type: 'image',
        caption: mediaItem.caption,
        isDeleted: false,
        previewUrl: getScaledImage({
          imageUrl: mediaItem.url,
          width: remainingData.width,
        }),
        thumbnailUrl: mediaItem.url,
      } satisfies Media<'image'>;
    } else {
      return {
        ...mediaItem,
        type: 'video',
        isDeleted: false,
        thumbnailUrl: getScaledImage({
          imageUrl: getVideoThumbnailUrl(mediaItem.url),
          width: remainingData.width,
        }),
      } as Media<'video'>;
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
