import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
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
    case 'povReply':
      return {
        pov_reply: {
          content_url: message.meta.contentUrl,
          meme_index: message.meta.memeIndex,
          pov_message_id: message.meta.povMessageId,
          prediction_text: message.meta.predictionText,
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
    case 'profileSectionReply':
      return {
        profile_section_reply: profileSectionReplyTransformer(message.meta),
      };
  }
};

const profileSectionReplyTransformer = (
  compliment: ProfileSectionReplyMeta
) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const meta: any = {};
  // artists
  if (compliment.meta?.artists) {
    meta.artists = compliment.meta.artists;
  }
  // photo_dump
  if (compliment.meta?.photoDump) {
    meta.photo_dump = {
      url: compliment.meta.photoDump.url,
      id: compliment.meta.photoDump.id,
      thumbnail_url: compliment.meta.photoDump.thumbnailUrl,
      caption: compliment.meta.photoDump.caption,
    };
  }
  // prompts
  if (compliment.meta?.prompts) {
    meta.prompts = compliment.meta.prompts;
  }
  // watchlist
  if (compliment.meta?.watchlist) {
    meta.watchlist = compliment.meta.watchlist;
  }
  // ugc_memes
  if (compliment.meta?.ugcMemes) {
    meta.ugc_memes = {
      url: compliment.meta.ugcMemes.url,
      id: compliment.meta.ugcMemes.id,
      thumbnail_url: compliment.meta.ugcMemes.thumbnailUrl,
      content_type: compliment.meta.ugcMemes.contentType,
    };
  }
  // pov_memes
  if (compliment.meta?.povMemes) {
    const pm = compliment.meta.povMemes;
    meta.pov_memes = pm;
  }
  // user_meme_insights
  if (compliment.meta?.userMemeInsights) {
    const ui = compliment.meta.userMemeInsights;

    meta.user_meme_insights = {
      id: ui.id,
      gradient: ui.gradient,
      graphic: ui.graphic,
      highlight_words: ui.highlightWords,
      insight_text: ui.insightText,
      pattern: ui.pattern,
      is_mothers_day_insight: ui.isMothersDayInsight,
      prompt_id: ui.promptId,
      source: ui.source,
    };
  }
  // user_interests
  if (compliment.meta?.userInterests) {
    const data = compliment.meta.userInterests;
    meta.user_interests = {
      interests: data.interests.map((interest) => ({
        category_id: interest.categoryId,
        id: interest.id,
        display_name: interest.displayName,
      })),
    };
  }
  return {
    complimented_on_asset: compliment.complimentedOnAsset,
    section: compliment.section,
    meta, // only what exists
  };
};

export default parseMeta;
