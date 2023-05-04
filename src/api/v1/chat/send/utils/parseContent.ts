import { SendMessageAPIMessage, SendMessageAPIRawPayload } from '../types';

const parseContent = (
  message: SendMessageAPIMessage
): SendMessageAPIRawPayload['content'] => {
  switch (message.type) {
    case 'media':
    case 'mediaReply':
      return {
        text: null,
        media: message.content.map((mediaItem) => {
          if (mediaItem.type === 'gif') {
            return {
              is_deleted: mediaItem.isDeleted,
              media_id: mediaItem.mediaId,
              type: mediaItem.type,
              url: mediaItem.url,
            };
          }
          return {
            is_deleted: mediaItem.isDeleted,
            type: mediaItem.type,
            url: mediaItem.url,
          };
        }),
      };
    case 'iceBreaker':
    case 'text':
    case 'textReply':
      return {
        media: [],
        text: message.content,
      };
    default:
      return {
        media: [],
        text: null,
      };
  }
};

export default parseContent;
