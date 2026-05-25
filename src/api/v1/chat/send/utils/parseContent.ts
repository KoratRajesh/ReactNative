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
          switch (mediaItem.type) {
            case 'gif':
              return {
                is_deleted: mediaItem.isDeleted,
                media_id: mediaItem.mediaId,
                type: mediaItem.type,
                url: mediaItem.url,
                is_view_once: mediaItem.isViewOnce,
              };
            case 'image':
              return {
                is_deleted: mediaItem.isDeleted,
                type: mediaItem.type,
                url: mediaItem.url,
                cloudinary_public_id: mediaItem.cloudinaryPublicId,
                thumbnail_url: mediaItem.thumbnailUrl,
                caption: mediaItem.caption,
                is_view_once: mediaItem.isViewOnce,
              };
            case 'video':
              return {
                caption: mediaItem.caption,
                media_id: mediaItem.mediaId,
                is_deleted: mediaItem.isDeleted,
                type: mediaItem.type,
                url: mediaItem.url,
                is_view_once: mediaItem.isViewOnce,
              };
          }
        }),
      };
    case 'iceBreaker':
    case 'text':
    case 'textReply':
      return {
        media: [],
        text: message.content,
      };
    case 'profileSectionReply':
      return {
        text: message.content,
        media: [],
      };
    case 'povReply':
      return {
        text: typeof message.content === 'string' ? message.content : null,
        media:
          typeof message.content !== 'string'
            ? message.content.map((mediaItem) => {
                switch (mediaItem.type) {
                  case 'gif':
                    return {
                      is_deleted: mediaItem.isDeleted,
                      media_id: mediaItem.mediaId,
                      type: mediaItem.type,
                      url: mediaItem.url,
                      is_view_once: mediaItem.isViewOnce,
                    };
                  case 'image':
                    return {
                      is_deleted: mediaItem.isDeleted,
                      type: mediaItem.type,
                      url: mediaItem.url,
                      cloudinary_public_id: mediaItem.cloudinaryPublicId,
                      thumbnail_url: mediaItem.thumbnailUrl,
                      is_view_once: mediaItem.isViewOnce,
                    };
                  case 'video':
                    return {
                      caption: mediaItem.caption,
                      media_id: mediaItem.mediaId,
                      is_deleted: mediaItem.isDeleted,
                      type: mediaItem.type,
                      url: mediaItem.url,
                      is_view_once: mediaItem.isViewOnce,
                    };
                }
              })
            : [],
      };
    default:
      return {
        media: [],
        text: null,
      };
  }
};

export default parseContent;
