import type { CamelCasedPropertiesDeep } from 'type-fest';

import type { MessageRaw } from './MessageRaw';

type BaseAttributesRaw = Pick<
  MessageRaw,
  'created_at' | 'is_deleted' | 'message_id' | 'updated_at'
>;
type BaseAttributes = CamelCasedPropertiesDeep<BaseAttributesRaw>;

interface MessageBase extends BaseAttributes {
  sendStatus: 'sending' | 'sent' | 'failed' | 'autoResending';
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
    | 'bffMatch';
}

export type { MessageBase };
