import type { CamelCasedPropertiesDeep } from 'type-fest';

import type { MessageRaw } from './MessageRaw';

type BaseAttributesRaw = Pick<
  MessageRaw,
  'created_at' | 'is_deleted' | 'message_id' | 'updated_at'
>;
type BaseAttributes = CamelCasedPropertiesDeep<BaseAttributesRaw>;

interface MessageBase extends BaseAttributes {
  senderId: number;

  // TODO: Evaluate whether this interferes with discriminated unions.
  type: 'askAQuestion' | 'iceBreaker' | 'media' | 'memeDrop' | 'reply' | 'text';
}

export type { MessageBase };
