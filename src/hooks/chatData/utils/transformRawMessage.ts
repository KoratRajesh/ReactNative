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
} from '@types';

/**
 * TODO: Find some way of determining exact return type depending upon the `type` property
 * of `rawMessage` field and remove type-casting of this function across all places used.
 */
const transformRawMessage = (
  rawMessage: MessageRaw,
  isRepliedMessage = false
): Exclude<Message, DateStampMessage> | null => {
  const parsedCommonData = {
    createdAt: rawMessage.created_at,
    isDeleted: rawMessage.is_deleted,
    messageId: rawMessage.message_id,
    sendStatus: 'sent',
    updatedAt: rawMessage.updated_at,
  } satisfies Omit<MessageBase, 'type'>;

  switch (rawMessage.type) {
    case 'ask_a_question': {
      const askAQuestionDataRaw = rawMessage.meta.ask_a_question;

      return {
        ...parsedCommonData,
        senderId: rawMessage.sender,
        type: 'askAQuestion',
        content: {
          answer:
            askAQuestionDataRaw.a?.map(({ sender_id, ...properties }) => ({
              senderId: sender_id,
              ...properties,
            })) ?? [],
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

    case 'text': {
      return {
        ...parsedCommonData,
        senderId: rawMessage.sender,
        type: 'text',
        content: rawMessage.content.text ?? '',
        reactions: rawMessage.meta.reactions
          ? transformReactions(rawMessage.meta.reactions)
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
          reply: transformRawMessage(
            rawMessage.meta.reply.original_message,
            true
          ) as ReplyTextMessage['reply'],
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
          reply: transformRawMessage(
            rawMessage.meta.reply.original_message,
            true
          ) as ReplyMediaMessage['reply'],
        } satisfies ReplyMediaMessage;
      }
    }

    default:
      return null;
  }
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

const transformMedia = (rawMedia: MediaRaw[]) => {
  const parsedMedia: Media[] = rawMedia.map((data) => {
    return {
      isDeleted: data.is_deleted,
      mediaId: data.media_id,
      type: data.type,
      url: data.url,
      caption: data.caption,
    };
  });

  return parsedMedia;
};

const transformReactions = (rawReactionList: ReactionRaw[]) => {
  const parsedReactions: Reaction[] = rawReactionList.map((reactionData) => {
    return {
      reactedAt: reactionData.reacted_at,
      reaction: reactionData.reaction,
      reactionId: reactionData.reaction_id,
      sender: reactionData.sender,
    };
  });

  return parsedReactions;
};

export default transformRawMessage;
