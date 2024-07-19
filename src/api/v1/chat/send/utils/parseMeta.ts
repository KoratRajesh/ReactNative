import { SendMessageAPIMessage, SendMessageAPIRawPayload } from '..//types';

const parseMeta = (
  message: SendMessageAPIMessage
): SendMessageAPIRawPayload['meta'] => {
  switch (message.type) {
    case 'aiGift':
      return {
        ai_gift: {
          item_group_type: message.meta.aiGift.itemGroupType,
          item_url: message.meta.aiGift.itemUrl,
        },
      };
    // TODO: Add ask a question and icebreaker.
    case 'iceBreaker': {
      switch (message.iceBreakerData.section) {
        case 'gallery':
        case 'meme':
          return {
            icebreaker: {
              section: message.iceBreakerData.section,
              image_url: message.iceBreakerData.imageUrl,
            },
          };
        case 'movie':
        case 'music':
          return {
            icebreaker: {
              section: message.iceBreakerData.section,
              image_url: message.iceBreakerData.imageUrl,
              data: message.iceBreakerData.label,
            },
          };
        case 'prompt':
        case 'school':
        case 'work':
          return {
            icebreaker: {
              section: message.iceBreakerData.section,
              data: message.iceBreakerData.label,
            },
          };
      }

      break;
    }
    case 'mediaReply':
    case 'textReply':
      return {
        reply: { parent_message_id: message.reply.messageId },
      };
  }
};

export default parseMeta;
