import { SendCSMessageAPIMessage, SendCSMessageAPIRawPayload } from '../types';

const parseContent = (
  message: SendCSMessageAPIMessage
): SendCSMessageAPIRawPayload['content'] => {
  switch (message.type) {
    case 'media':
    case 'mediaReply':
      return {
        text: null,
        media: message.content.map((mediaItem) => {
          switch (mediaItem.type) {
            case 'gif':
              return {
                is_deleted: mediaItem.isDeleted,
                media_id: mediaItem.mediaId,
                type: mediaItem.type,
                url: mediaItem.url,
                caption: mediaItem.caption,
              };
            case 'image':
              return {
                is_deleted: mediaItem.isDeleted,
                type: mediaItem.type,
                url: mediaItem.url,
                cloudinary_public_id: mediaItem.cloudinaryPublicId,
                thumbnail_url: mediaItem.thumbnailUrl,
                caption: mediaItem.caption,
              };
            case 'video':
              return {
                caption: mediaItem.caption,
                media_id: mediaItem.mediaId,
                is_deleted: mediaItem.isDeleted,
                type: mediaItem.type,
                url: mediaItem.url,
              };
          }
        }),
      };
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
