import type { CamelCasedPropertiesDeep } from 'type-fest';

import type { ChatRoomUser } from '../User';
import type { ChatRoomRaw } from './ChatRoomRaw';

type CommonChatRoomAttributesRaw = Pick<
  ChatRoomRaw,
  'chatroom_id' | 'created_on' | 'is_empty' | 'user_ids'
>;

type CommonChatRoomAttributes =
  CamelCasedPropertiesDeep<CommonChatRoomAttributesRaw>;

interface ChatRoomBase extends CommonChatRoomAttributes {
  type: 'CUSTOMER_SUPPORT' | 'GOLDEN_MATCH' | 'MATCH' | 'FRIEND' | 'OUTREACH';
  userList: ChatRoomUser[];
}

export type { ChatRoomBase };
