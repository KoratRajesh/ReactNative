import * as Crypto from 'expo-crypto';

import { Media, MediaMessage, POVReplyMessage } from '@types';

type BaseArgs = {
  content:
    | Array<Pick<Media<'gif'>, 'mediaId' | 'type' | 'url'>>
    | Array<Pick<Media<'image'>, 'type' | 'url'>>
    | Array<Pick<Media<'video'>, 'caption' | 'mediaId' | 'type' | 'url'>>;
  width: number;
};

type MediaMessageArgs = BaseArgs & Pick<MediaMessage, 'senderId' | 'type'>;

function createPovReplyMessage({
  meta,
  content,
  senderId,
}: {
  meta: {
    memeIndex: number;
    contentUrl: string;
    povMessageId: string;
    predictionText: string;
  };

  content: string | MediaMessageArgs['content'];
  senderId: number;
}): POVReplyMessage {
  const creationTime = Date.now();
  const messageId = Crypto.randomUUID();

  const transformedContent: Media[] =
    typeof content !== 'string'
      ? content.map((mediaItem) => {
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
              isDeleted: false,
              previewUrl: mediaItem.url,
            } satisfies Media<'image'>;
          } else {
            return {
              ...mediaItem,
              type: 'video',
              isDeleted: false,
              thumbnailUrl: mediaItem.url,
            } as Media<'video'>;
          }
        })
      : [];
  return {
    meta: meta,
    messageId,
    type: 'povReply',
    content: typeof content === 'string' ? content : transformedContent,
    createdAt: creationTime,
    isDeleted: false,
    senderId,
    reactions: [],
    sendStatus: 'sending',
    updatedAt: creationTime,
  };
}
export { createPovReplyMessage };
