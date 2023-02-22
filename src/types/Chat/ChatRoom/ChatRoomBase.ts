import type { CamelCasedPropertiesDeep } from 'type-fest';

import type { User } from '../User';
import type { ChatRoomRaw } from './ChatRoomRaw';

type CommonChatRoomAttributesRaw = Pick<
  ChatRoomRaw,
  'chatroom_id' | 'created_on' | 'is_empty' | 'user_ids'
>;

type CommonChatRoomAttributes =
  CamelCasedPropertiesDeep<CommonChatRoomAttributesRaw>;

interface ChatRoomBase extends CommonChatRoomAttributes {
  // TODO: Evaluate whether `type` interferes with discriminating unions.
  type: 'CUSTOMER_SUPPORT' | 'GOLDEN_MATCH' | 'MATCH' | 'FRIEND' | 'OUTREACH';
  userList: User[];
}

export type { ChatRoomBase };
