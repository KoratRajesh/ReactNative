import { CsNotifMessage, CsNotifMessageRaw } from '@types';

const transformNotificationMessage = (
  rawMessage: CsNotifMessageRaw
): CsNotifMessage | undefined => {
  if (rawMessage.type === 'text') {
    return {
      type: 'text',
      content: rawMessage.content,
    };
  }
  if (rawMessage.type === 'clickable_link') {
    return {
      type: 'clickableLink',
      linkText: rawMessage.link_text,
      linkUrl: rawMessage.link_url,
      content: rawMessage.content,
      successUrl: rawMessage.success_url,
      media: rawMessage.media
        ? {
            thumbnailUrl: rawMessage.media.thumbnail_url,
            type: rawMessage.media.type,
            url: rawMessage.media.url,
            caption: rawMessage.media.caption,
          }
        : undefined,
    };
  }
  if (rawMessage.type === 'media') {
    return {
      type: 'media',
      content: {
        thumbnailUrl: rawMessage.content.thumbnail_url,
        type: rawMessage.content.type,
        url: rawMessage.content.url,
        caption: rawMessage.content.caption,
      },
    };
  }
};

export default transformNotificationMessage;
