import type { CamelCasedPropertiesDeep } from 'type-fest';
import type { MessageRaw } from './MessageRaw';

type BaseAttributesRaw = Pick<
  MessageRaw,
  | 'created_at'
  | 'is_deleted'
  | 'message_id'
  | 'updated_at'
  | 'appside_timestamp'
  | 'sender_seq_num'
>;
type BaseAttributes = CamelCasedPropertiesDeep<BaseAttributesRaw>;

interface MessageBase extends BaseAttributes {
  sendStatus: 'sending' | 'sent' | 'failed' | 'autoResending';
  showSeen?: boolean;
  seenAt?: number;
  showDelivered?: boolean;
  conversationId?: string;
  type:
    | 'askAQuestion'
    | 'dateStamp'
    | 'humorMatch'
    | 'iceBreaker'
    | 'media'
    | 'memeDrop'
    | 'reply'
    | 'text'
    | 'matchCompatibility'
    | 'matchUserAction'
    | 'clickableLink'
    | 'aiGift'
    | 'aiGiftNudge'
    | 'bffMatch'
    | 'povReply'
    | 'csQueryInitiation'
    | 'paywall'
    | 'lastReadInfo'
    | 'profileSectionReply';
  senderMeta?: {
    handle: string;
    profilePhoto: string;
  };
  viewOnceOpenedAt?: number | null;
}

export type { MessageBase };
