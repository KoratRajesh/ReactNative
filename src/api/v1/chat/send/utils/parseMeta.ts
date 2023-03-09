import { SendMessageAPIMessage, SendMessageAPIRawPayload } from '..//types';

const parseMeta = (
  message: SendMessageAPIMessage
): SendMessageAPIRawPayload['meta'] => {
  switch (message.type) {
    // TODO: Add ask a question and icebreaker.
    case 'mediaReply':
    case 'textReply':
      return {
        reply: { parent_message_id: message.reply.messageId },
      };
  }
};

export default parseMeta;
