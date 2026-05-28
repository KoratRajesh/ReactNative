import { convertKeysToCamel, getScaledImage } from '@utils';

import type {
  AskAQuestionMessage,
  DateStampMessage,
  HumorMatchMessage,
  IceBreakerMessage,
  IceBreakerRaw,
  InterestIceBreaker,
  Media,
  MediaMessage,
  MediaRaw,
  MemeDropMessage,
  Message,
  MessageBase,
  MessageRaw,
  ProfileImageIceBreaker,
  ProfileTextIceBreaker,
  Reaction,
  ReactionRaw,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
  LinkActionMessage,
  Compliment,
  ComplimentRaw,
} from '@types';
import {
  GenieMessageModel,
  GenieMessageModelRaw,
  ProfileSectionReplyMetaRaw,
} from '@api/v1/chat/send/types';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';

interface Args {
  isRepliedMessage?: boolean;
  rawMessage: MessageRaw;
  mediaPreviewWidth?: number;
}

/**
 * TODO: Find some way of determining exact return type depending upon the `type` property
 * of `rawMessage` field and remove type-casting of this function across all places used.
 */
const transformRawMessage = ({
  rawMessage,
  mediaPreviewWidth,
  isRepliedMessage = false,
}: Args): Exclude<Message, DateStampMessage> | null => {
  const parsedCommonData = {
    appsideTimestamp: rawMessage.appside_timestamp,
    senderSeqNum: rawMessage.sender_seq_num,
    createdAt: rawMessage.created_at,
    isDeleted: rawMessage.is_deleted,
    messageId: rawMessage.message_id,
    sendStatus: 'sent',
    conversationId: rawMessage.conversation_id,
    updatedAt: rawMessage.updated_at,
    senderMeta: rawMessage.sender_meta
      ? {
          handle: rawMessage.sender_meta.handle,
          profilePhoto: rawMessage.sender_meta.profile_photo,
        }
      : undefined,
    viewOnceOpenedAt: rawMessage.view_once_opened_at,
  } satisfies Omit<MessageBase, 'type'>;

  switch (rawMessage.type) {
    case 'cs_query_initiation':
      return {
        ...parsedCommonData,
        type: 'csQueryInitiation',
        content: rawMessage.content,
        senderId: rawMessage.sender,
      };
    case 'ai_gift': {
      const aiGiftDataRaw = rawMessage.meta.ai_gift;
      const { item_group_type, item_url } = aiGiftDataRaw;
      return {
        ...parsedCommonData,
        senderId: rawMessage.sender,
        type: 'aiGift',
        content: item_group_type,
        meta: {
          aiGift: {
            itemGroupType: item_group_type,
            itemUrl: item_url,
          },
        },
        reactions: [],
      };
    }
    case 'ask_a_question': {
      const askAQuestionDataRaw = rawMessage.meta.ask_a_question;

      return {
        ...parsedCommonData,
        senderId: rawMessage.sender,
        type: 'askAQuestion',
        content: {
          answer: askAQuestionDataRaw.a,
          question: askAQuestionDataRaw.q,
        },
      } satisfies AskAQuestionMessage;
    }

    case 'humor_match_card': {
      return {
        ...parsedCommonData,
        type: 'humorMatch',
      } satisfies HumorMatchMessage;
    }

    case 'icebreaker': {
      const iceBreakerDataRaw = rawMessage.meta.icebreaker;

      return {
        ...parsedCommonData,
        content: rawMessage.content.text ?? '',
        iceBreakerData: transformIceBreaker(iceBreakerDataRaw),
        senderId: rawMessage.sender,
        type: 'iceBreaker',
      } satisfies IceBreakerMessage;
    }

    case 'meme_drop': {
      return {
        ...parsedCommonData,
        type: 'memeDrop',
        content: transformMedia(rawMessage.meta.meme_drop),
      } satisfies MemeDropMessage;
    }

    case 'media': {
      const postId =
        rawMessage.meta_type === 'post_share'
          ? rawMessage.meta?.post_share?.post_id
          : undefined;
      return {
        ...parsedCommonData,
        senderId: rawMessage.sender,
        type: 'media',
        content: transformMedia(rawMessage.content.media),
        reactions: rawMessage.meta.reactions
          ? transformReactions(rawMessage.meta.reactions)
          : [],
        postId: postId,
      } satisfies MediaMessage;
    }

    case 'text': {
      return {
        ...parsedCommonData,
        senderId: rawMessage.sender,
        type: 'text',
        content: rawMessage.content.text ?? '',
        reactions: rawMessage.meta
          ? rawMessage.meta.reactions
            ? transformReactions(rawMessage.meta.reactions)
            : []
          : [],
      } satisfies TextMessage;
    }

    case 'reply': {
      if (isRepliedMessage) {
        if (rawMessage.content.text) {
          return {
            ...parsedCommonData,
            senderId: rawMessage.sender,
            type: 'text',
            content: rawMessage.content.text,
            reactions: rawMessage.meta.reactions
              ? transformReactions(rawMessage.meta.reactions)
              : [],
          } satisfies TextMessage;
        } else {
          return {
            ...parsedCommonData,
            senderId: rawMessage.sender,
            type: 'media',
            content: transformMedia(rawMessage.content.media),
            reactions: rawMessage.meta.reactions
              ? transformReactions(rawMessage.meta.reactions)
              : [],
          } satisfies MediaMessage;
        }
      }

      if (rawMessage.content.text) {
        return {
          ...parsedCommonData,
          senderId: rawMessage.sender,
          type: 'textReply',
          content: rawMessage.content.text,
          reactions: rawMessage.meta.reactions
            ? transformReactions(rawMessage.meta.reactions)
            : [],
          reply: transformRawMessage({
            mediaPreviewWidth,
            rawMessage: rawMessage.meta.reply.original_message,
            isRepliedMessage: true,
          }) as ReplyTextMessage['reply'],
        } satisfies ReplyTextMessage;
      } else {
        return {
          ...parsedCommonData,
          senderId: rawMessage.sender,
          type: 'mediaReply',
          content: transformMedia(rawMessage.content.media),
          reactions: rawMessage.meta.reactions
            ? transformReactions(rawMessage.meta.reactions)
            : [],
          reply: transformRawMessage({
            mediaPreviewWidth,
            rawMessage: rawMessage.meta.reply.original_message,
            isRepliedMessage: true,
          }) as ReplyMediaMessage['reply'],
        } satisfies ReplyMediaMessage;
      }
    }
    case 'match_compatibility_card':
      return {
        ...parsedCommonData,
        type: 'matchCompatibility',
        meta: {
          matchCompatibilityCard: {
            pov: rawMessage.meta.match_compatibility_card.pov.map((raw) => ({
              cardDetails: {
                commonInsights: raw.card_details?.common_insights,
                compatibleTags: raw.card_details?.compatible_tags,
                schmoozePredicts: {
                  promptHeader:
                    raw.card_details?.schmooze_predicts?.prompt_header ?? '',
                  prompt: raw.card_details?.schmooze_predicts?.prompt ?? '',
                },
              },
              cardType: raw.card_type,
              contentType: raw.content_type ?? 'image',
              contentUrl: raw.content_url,
              thumbnailUrl: raw.thumbnail_url ?? '',
              contentBlurhash: raw.content_blurhash,
              postId: raw.post_id,
              prompt: raw.prompt,
              type: raw.type,
            })),
            version: rawMessage.meta.match_compatibility_card.version ?? 0,
            replyEnabled:
              rawMessage.meta.match_compatibility_card.reply_enabled ?? false,
            humorMatchPercentage:
              rawMessage.meta.match_compatibility_card.humor_match_percentage,
          },
        },
      };
    case 'bff_match_card':
      return {
        ...parsedCommonData,
        type: 'bffMatch',
        meta: {
          bffMatchCard: rawMessage.meta.bff_match_card,
        },
      };

    case 'ai_gift_nudge':
      return {
        ...parsedCommonData,
        type: 'aiGiftNudge',
        content: rawMessage.content,
      };

    case 'match_user_actions':
      return {
        ...parsedCommonData,
        type: 'matchUserAction',
        meta: {
          matchUserActions: {
            compliments: rawMessage.meta.match_user_actions.compliments.map(
              (compliment) => complimentTransformer(compliment)
            ),
            isSuperliked: rawMessage.meta.match_user_actions.is_superliked,
            pokeNote: rawMessage.meta.match_user_actions.poke_note,
          },
        },
        senderId: rawMessage.sender,
        content:
          rawMessage.meta.match_user_actions.compliments.length > 0
            ? rawMessage.meta.match_user_actions.compliments.map((compliment) =>
                complimentTransformer(compliment)
              )[0].message
            : '',
        reactions: [],
      };
    case 'clickable_link':
      return {
        ...parsedCommonData,
        type: 'clickableLink',
        meta: {
          linkText: rawMessage.meta.clickable_link.link_text,
          linkUrl: rawMessage.meta.clickable_link.link_url,
          successUrl: rawMessage.meta.clickable_link.success_url,
        },
        senderId: rawMessage.sender,
        content: rawMessage.content.text,
        images: transformMedia(rawMessage.content.media),
        reactions: [],
      } satisfies LinkActionMessage;
    case 'pov_reply':
      return {
        ...parsedCommonData,
        type: 'povReply',
        meta: {
          contentUrl: rawMessage.meta.pov_reply.content_url,
          memeIndex: rawMessage.meta.pov_reply.meme_index,
          povMessageId: rawMessage.meta.pov_reply.pov_message_id,
          predictionText: rawMessage.meta.pov_reply.prediction_text,
        },
        senderId: rawMessage.sender,
        content: rawMessage.content.text
          ? rawMessage.content.text
          : transformMedia(rawMessage.content.media),
        reactions: [],
      };
    case 'profile_section_reply':
      return {
        ...parsedCommonData,
        type: 'profileSectionReply',
        meta: profileSectionReplyTransformer(
          rawMessage.meta.profile_section_reply
        ),
        senderId: rawMessage.sender,
        content: rawMessage.content.text ?? '',
        reactions: rawMessage.meta.reactions
          ? transformReactions(rawMessage.meta.reactions)
          : [],
      };
    case 'last_read_info':
      return {
        ...parsedCommonData,
        type: 'lastReadInfo',
        firstName: rawMessage.first_name,
        profilePicData: rawMessage.profile_pic_data,
        userId: rawMessage.user_id,
        senderId: rawMessage.user_id,
      };
    default:
      return null;
  }
};

const profileSectionReplyTransformer = (
  compliment: ProfileSectionReplyMetaRaw
) => {
  const transformedCompliment: ProfileSectionReplyMeta = {
    complimentedOnAsset: compliment.complimented_on_asset,
    section: compliment.section,
    meta: {
      artists: compliment.meta?.artists,
      photoDump: {
        url: compliment.meta?.photo_dump?.url ?? '',
        id: compliment.meta?.photo_dump?.id ?? 0,
        thumbnailUrl: compliment.meta?.photo_dump?.thumbnail_url ?? '',
        caption: compliment.meta?.photo_dump?.caption ?? '',
      },
      prompts: compliment.meta?.prompts,
      watchlist: compliment.meta?.watchlist,
      ugcMemes: {
        url: compliment.meta?.ugc_memes?.url ?? '',
        id: compliment.meta?.ugc_memes?.id ?? 0,
        thumbnailUrl: compliment.meta?.ugc_memes?.thumbnail_url ?? '',
        contentType: compliment.meta?.ugc_memes?.content_type ?? '',
      },
      povMemes: compliment.meta?.pov_memes,
      userMemeInsights: {
        id: compliment.meta?.user_meme_insights?.id ?? 0,
        gradient: compliment.meta?.user_meme_insights?.gradient ?? [],
        graphic: compliment.meta?.user_meme_insights?.graphic ?? '',
        highlightWords:
          compliment.meta?.user_meme_insights?.highlight_words ?? [],
        insightText: compliment.meta?.user_meme_insights?.insight_text ?? '',
        pattern: compliment.meta?.user_meme_insights?.pattern ?? '',
        isMothersDayInsight:
          compliment.meta?.user_meme_insights?.is_mothers_day_insight ?? false,
        promptId: compliment.meta?.user_meme_insights?.prompt_id ?? 1,
        source: compliment.meta?.user_meme_insights?.source ?? '',
      },
      userInterests: {
        interests: (compliment.meta?.user_interests?.interests ?? []).map(
          (interest) => ({
            categoryId: interest.category_id,
            id: interest.id,
            displayName: interest.display_name,
          })
        ),
      },
    },
  };
  return transformedCompliment;
};

const transformIceBreaker = (rawIceBreaker: IceBreakerRaw) => {
  const iceBreakerType = rawIceBreaker.section;

  switch (iceBreakerType) {
    case 'movie':
    case 'music':
      return {
        imageUrl: rawIceBreaker.image_url,
        label: rawIceBreaker.data,
        section: rawIceBreaker.section,
      } as InterestIceBreaker;
    case 'gallery':
    case 'meme':
      return {
        imageUrl: rawIceBreaker.image_url,
        section: rawIceBreaker.section,
      } as ProfileImageIceBreaker;
    case 'prompt':
    case 'school':
    case 'work':
      return {
        label: rawIceBreaker.data,
        section: rawIceBreaker.section,
      } as ProfileTextIceBreaker;
  }
};

const transformMedia = (rawMedia: MediaRaw[], mediaPreviewWidth?: number) => {
  const parsedMedia: Media[] = rawMedia.map((data) => {
    if (data.type === 'gif') {
      return {
        isDeleted: data.is_deleted,
        mediaId: data.media_id,
        type: data.type,
        url: data.url,
        thumbnailUrl: data.thumbnail_url ?? data.url,
        isViewOnce: data.is_view_once,
      } satisfies Media<'gif'>;
    } else if (data.type === 'image/b64') {
      return {
        url: '',
        type: data.type,
        base64: data.base64,
        isViewOnce: data.is_view_once,
      } satisfies Media<'image/b64'>;
    } else if (data.type === 'image') {
      return {
        isDeleted: data.is_deleted,
        type: data.type,
        url: data.url,
        cloudinaryPublicId: data.cloudinary_public_id,
        awsPublicId: data.aws_public_id,
        thumbnailUrl: data.url,
        caption: data.caption,
        previewUrl: mediaPreviewWidth
          ? getScaledImage({
              imageUrl: data.url,
              width: mediaPreviewWidth,
            })
          : data.thumbnail_url,
        isViewOnce: data.is_view_once,
      } satisfies Media<'image'>;
    } else {
      return {
        caption: data.caption,
        isDeleted: data.is_deleted,
        mediaId: data.media_id,
        thumbnailUrl: data.thumbnail_url ?? '',
        type: 'video',
        url: data.url,
        isViewOnce: data.is_view_once,
      } satisfies Media<'video'>;
    }
  });

  return parsedMedia;
};

const transformReactions = (rawReactionList: ReactionRaw[]) => {
  if (!rawReactionList) return [];
  const parsedReactions: Reaction[] = rawReactionList?.map((reactionData) => {
    return {
      reactedAt: reactionData.reacted_at,
      reaction: reactionData.reaction,
      reactionId: reactionData.reaction_id,
      sender: reactionData.sender,
    };
  });

  return parsedReactions;
};

const complimentTransformer = (compliment: ComplimentRaw) => {
  const transformedCompliment: Compliment = {
    complimentedOnAsset: compliment.complimented_on_asset,
    message: compliment.message,
    section: compliment.section,
    version: compliment.version,
    meta: {
      artists: compliment.meta?.artists,
      photoDump: {
        url: compliment.meta?.photo_dump?.url ?? '',
        id: compliment.meta?.photo_dump?.id ?? 0,
        thumbnailUrl: compliment.meta?.photo_dump?.thumbnail_url ?? '',
        caption: compliment.meta?.photo_dump?.caption ?? '',
      },
      prompts: compliment.meta?.prompts,
      watchlist: compliment.meta?.watchlist,
      ugcMemes: {
        url: compliment.meta?.ugc_memes?.url ?? '',
        id: compliment.meta?.ugc_memes?.id ?? 0,
        thumbnailUrl: compliment.meta?.ugc_memes?.thumbnail_url ?? '',
        contentType: compliment.meta?.ugc_memes?.content_type ?? 'image',
      },
      povMemes: {
        cardType: compliment.meta?.pov_memes?.card_type ?? 'schmooze_predicts',
        commonInsights: {
          id: compliment.meta?.pov_memes?.common_insights?.id ?? 0,
          prompt: compliment.meta?.pov_memes?.common_insights?.prompt ?? '',
          thumbnailUrl:
            compliment.meta?.pov_memes?.common_insights?.thumbnail_url ?? '',
          url: compliment.meta?.pov_memes?.common_insights?.url ?? '',
          contentType:
            compliment.meta?.pov_memes?.common_insights?.content_type ??
            'image',
        },
        compatibleTags: compliment.meta?.pov_memes?.compatible_tags,
        schmoozePredicts: {
          id: compliment.meta?.pov_memes?.schmooze_predicts?.id ?? 0,
          prompt: compliment.meta?.pov_memes?.schmooze_predicts?.prompt ?? '',
          promptHeader:
            compliment.meta?.pov_memes?.schmooze_predicts?.prompt_header ?? '',
          url: compliment.meta?.pov_memes?.schmooze_predicts?.url,
          thumbnailUrl:
            compliment.meta?.pov_memes?.schmooze_predicts?.thumbnail_url ?? '',
          contentType:
            compliment.meta?.pov_memes?.schmooze_predicts?.content_type ??
            'image',
        },
      },
      userMemeInsights: {
        id: compliment.meta?.user_meme_insights?.id ?? 0,
        gradient: compliment.meta?.user_meme_insights?.gradient ?? [],
        graphic: compliment.meta?.user_meme_insights?.graphic ?? '',
        highlightWords:
          compliment.meta?.user_meme_insights?.highlight_words ?? [],
        insightText: compliment.meta?.user_meme_insights?.insight_text ?? '',
        pattern: compliment.meta?.user_meme_insights?.pattern ?? '',
        isMothersDayInsight:
          compliment.meta?.user_meme_insights?.is_mothers_day_insight ?? false,
        promptId: compliment.meta?.user_meme_insights?.prompt_id ?? 1,
        source: compliment.meta?.user_meme_insights?.source ?? '',
      },
      userInterests: {
        interests:
          compliment.meta?.user_interests?.interests?.map((interest) => ({
            id: interest.id,
            displayName: interest.display_name,
            categoryId: interest.category_id,
          })) ?? [],
      },
    },
  };

  return transformedCompliment;
};

export const transformGenieMessage = (
  rawMessage: GenieMessageModelRaw
): GenieMessageModel => {
  const finalMessage: GenieMessageModel = {
    messageId: rawMessage.message_id,
    messageType: rawMessage.message_type,
    createdAt: rawMessage.created_at,
    updatedAt: rawMessage.updated_at,
    content: {
      casual: rawMessage.content.casual,
      adventure: rawMessage.content.adventure,
      vibe: rawMessage.content.vibe,
      header: rawMessage.content.header,
      sectionType: rawMessage.content.section_type,
      messages: (rawMessage.content.messages || []).map((message) => ({
        text: message.text,
        subHeader: message.sub_header,
        suggestionId: message.suggestion_id,
      })),
      media: rawMessage?.content?.media
        ? rawMessage.content.media.map((media) => {
            return {
              imageCaption: media.image_caption,
              imageUrl: media.image_url,
            };
          })
        : [],
      about: rawMessage.content.about,
      into: rawMessage.content.into,
      impress: rawMessage.content.impress,
      commonGround: rawMessage.content.common_ground,
      tabs: rawMessage.content.tabs
        ? (convertKeysToCamel(
            rawMessage.content.tabs
          ) as GenieMessageModel['content']['tabs'])
        : [],
      heading: rawMessage.content.heading
        ? {
            firstName: rawMessage.content.heading.first_name,
            age: rawMessage.content.heading.age,
            isVerified: rawMessage.content.heading.is_verified,
          }
        : undefined,
    },
    sender: rawMessage.sender,
    appsideTimestamp: rawMessage.appside_timestamp,
    senderSeqNum: rawMessage.sender_seq_num,
    parentMessageId: rawMessage.parent_message_id,
    otherUserId: rawMessage.other_user_id,
    retryCount: rawMessage.retry_count,
    requestId: rawMessage.request_id,
    responseGroupId: rawMessage.response_group_id,
    groupClass: rawMessage.group_class,
  };
  return finalMessage;
};
export default transformRawMessage;
