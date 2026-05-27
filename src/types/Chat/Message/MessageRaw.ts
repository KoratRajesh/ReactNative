import { AskAQuestionRaw, IceBreakerRaw, ReactionRaw } from '../MessageMeta';

import { MatchUserActionsRaw } from '@api/v3/matches/types';
import { MediaRaw } from '../Content';
import {
  GenieMessageModelRaw,
  ProfileSectionReplyMetaRaw,
} from '@api/v1/chat/send/types';

interface MessageBaseRaw {
  /** @description Epoch timestamp at which the message was sent by the user. */
  created_at: number;

  /** @description Flag denoting that the message was deleted. */
  is_deleted: boolean;

  /**
   * @description UUID for the message.
   *
   * @remarks Created by backend.
   */
  message_id: string;

  /**
   * @description User ID of the sender.
   *
   * @remarks
   * This can be 0 if the message is sent by Schmooze (in case of auto-drops OR humor
   * match card).
   */
  sender: number;

  /** @description Epoch timestamp at which the message was updated by the user. */
  updated_at: number;
  appside_timestamp?: number;
  sender_seq_num?: number;
  conversation_id?: string;
  sender_meta?: {
    handle: string;
    profile_photo: string;
  };
  view_once_opened_at?: number | null;
  meta_type?: string;
}

interface PromptMessageRaw extends MessageBaseRaw {
  content: { text: string | null };

  /**
   * @description Metadata related to the message. This holds information about
   * **reactions** and **replied-to message** (in case the message is a reply) as well as
   * engagement prompts by Schmooze — **ice breakers**, **ask a question**, **meme drop**,
   * and other prompts.
   */
  meta: {
    /**
     * @description Contains information about the "Ask a Question" prompt.
     *
     * @remarks Contains data only if the `type` field has value `ask_a_question`
     */
    ask_a_question: AskAQuestionRaw;

    /**
     * @description Contains information about the "Ice Breaker" prompt.
     *
     * @remarks Contains data only if the `type` field has value `icebreaker`
     */
    icebreaker: IceBreakerRaw;

    /**
     * @description Contains information about the "Meme Drop" prompt.
     *
     * @remarks Contains data only if the `type` field has value `meme_drop`
     */
    meme_drop: MediaRaw[];
  };

  type: 'ask_a_question' | 'icebreaker' | 'meme_drop';
}

interface NonReplyMessageRaw extends MessageBaseRaw {
  /**
   * @description Value of the message sent by the user.
   *
   * @remarks
   * - Either `text` or `media` field has value at a time but both of these fields won't
   *   have value at the same time.
   * - If the `type` property's value is `text` then the `text` field will have value.
   * - If the `type` property's value is `media` then the `media` field will have value.
   * - If the `type` property's value is `reply` then either `text` or `media` field will
   *   have value.
   */
  content: {
    text: string | null;
    media: MediaRaw[];
  };

  /**
   * @description Metadata related to the message. This holds information about
   * **reactions** and **replied-to message** (in case the message is a reply) as well as
   * engagement prompts by Schmooze — **ice breakers**, **ask a question**, **meme drop**,
   * and other prompts.
   */
  meta: {
    match_user_actions?: MatchUserActionsRaw;
    /** @description Contains information about all reactions on current message. */
    reactions?: ReactionRaw[];
  };

  type: 'media' | 'text';
}

interface ReplyMessageRaw extends MessageBaseRaw {
  /**
   * @description Value of the message sent by the user.
   *
   * @remarks
   * - Either `text` or `media` field has value at a time but both of these fields won't
   *   have value at the same time.
   * - If the `type` property's value is `text` then the `text` field will have value.
   * - If the `type` property's value is `media` then the `media` field will have value.
   * - If the `type` property's value is `reply` then either `text` or `media` field will
   *   have value.
   */
  content: {
    text: string | null;
    media: MediaRaw[];
  };

  /**
   * @description Metadata related to the message. This holds information about
   * **reactions** and **replied-to message** (in case the message is a reply) as well as
   * engagement prompts by Schmooze — **ice breakers**, **ask a question**, **meme drop**,
   * and other prompts.
   */
  meta: {
    /** @description Contains information about all reactions on current message. */
    reactions?: ReactionRaw[];

    /**
     * @description
     * Contains information about the message to which the current message is a reply.
     */
    reply: {
      original_message: NonReplyMessageRaw;
      parent_message_id: number;
    };
  };

  type: 'reply';
}

interface AIGiftNudgeRaw extends MessageBaseRaw {
  type: 'ai_gift_nudge';
  content: { text: string | null };
}

interface HumorMatchMessageRaw extends MessageBaseRaw {
  type: 'humor_match_card';
}

/** @deprecated */
interface SillyMatchMessageRaw extends MessageBaseRaw {
  type: 'silly_match_card';
}

interface MatchCompatibilityMessageRaw extends MessageBaseRaw {
  meta: {
    match_compatibility_card: {
      pov: {
        type: string;
        post_id: number;
        content_url: string;
        thumbnail_url: string;
        content_blurhash: string;
        prompt: string;
        card_type: 'compatible_tags' | 'common_insights' | 'schmooze_predicts';
        content_type: 'image' | 'video';
        card_details?: {
          compatible_tags?: {
            tags: string[];
            header: string;
          };
          common_insights?: {
            prompt: string;
          };
          schmooze_predicts?: {
            prompt: string;
            prompt_header: string;
          };
        };
      }[];
      version: number;
      humor_match_percentage: string;
      reply_enabled: boolean;
    };
  };
  type: 'match_compatibility_card';
}

interface BFFMessageRaw extends MessageBaseRaw {
  type: 'bff_match_card';
  meta: {
    bff_match_card: {
      text: string;
    };
  };
}

interface MatchUserActionMessageRaw extends MessageBaseRaw {
  type: 'match_user_actions';
  meta: {
    match_user_actions: MatchUserActionsRaw;
  };
}

interface ProfileSectionReplyRaw extends MessageBaseRaw {
  type: 'profile_section_reply';
  meta: {
    profile_section_reply: ProfileSectionReplyMetaRaw;
    reactions?: ReactionRaw[];
  };
  content: {
    text: string | null;
    media: MediaRaw[];
  };
}

interface AIGiftMessageRaw extends MessageBaseRaw {
  type: 'ai_gift';
  meta: {
    ai_gift: {
      item_url: string;
      item_group_type: string; // group type in caps
    };
  };
}

interface LinkActionMessageRaw extends MessageBaseRaw {
  type: 'clickable_link';
  meta: {
    clickable_link: {
      link_text: string;
      link_url: string;
      success_url?: string;
    };
  };
  content: {
    media: MediaRaw[];
    text: string;
  };
}

interface POVReplyMessageRaw extends MessageBaseRaw {
  type: 'pov_reply';
  meta: {
    pov_reply: {
      pov_message_id: string;
      meme_index: number;
      content_url: string;
      prediction_text: string;
    };
  };
  content: {
    text: string | null;
    media: MediaRaw[];
  };
}

interface CsQueryInitiationMessageRaw extends MessageBaseRaw {
  type: 'cs_query_initiation';
  content: string;
  sender: number;
}

interface LastReadInfoMessageRaw extends MessageBaseRaw {
  type: 'last_read_info';
  first_name: string;
  profile_pic_data: string;
  user_id: number;
  message_id: string;
}

type MessageRaw =
  | HumorMatchMessageRaw
  | PromptMessageRaw
  | SillyMatchMessageRaw
  | NonReplyMessageRaw
  | ReplyMessageRaw
  | MatchCompatibilityMessageRaw
  | MatchUserActionMessageRaw
  | BFFMessageRaw
  | AIGiftMessageRaw
  | AIGiftNudgeRaw
  | LinkActionMessageRaw
  | POVReplyMessageRaw
  | CsQueryInitiationMessageRaw
  | GenieMessageModelRaw
  | LastReadInfoMessageRaw
  | ProfileSectionReplyRaw;

export type { MessageRaw };
