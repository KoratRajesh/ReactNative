import type { ContentTypeRaw, SendCSMessageAPIMessage } from '../types';

const getRawContentType = (
  type: SendCSMessageAPIMessage['type']
): ContentTypeRaw => {
  if (type === 'media' || type === 'mediaReply') {
    return 'media';
  }

  if (type === 'text' || type === 'textReply') {
    return 'text';
  }

  return 'NA';
};

export { getRawContentType };
