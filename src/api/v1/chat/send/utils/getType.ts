import type {
  ContentTypeRaw,
  MetaTypeRaw,
  SendMessageAPIMessage,
} from '../types';

const getRawContentType = (
  type: SendMessageAPIMessage['type']
): ContentTypeRaw => {
  if (type === 'media' || type === 'mediaReply') {
    return 'media';
  }

  if (type === 'text' || type === 'textReply') {
    return 'text';
  }

  return 'NA';
};

const getRawMetaType = (
  type: SendMessageAPIMessage['type']
): MetaTypeRaw | undefined => {
  switch (type) {
    case 'aiGift':
      return 'ai_gift';
    case 'askAQuestion':
      return 'ask_a_question';
    case 'iceBreaker':
      return 'icebreaker';
    case 'mediaReply':
    case 'textReply':
      return 'reply';
    case 'povReply':
      return 'pov_reply';
    case 'profileSectionReply':
      return 'profile_section_reply';
    default:
      return;
  }
};

export { getRawContentType, getRawMetaType };
