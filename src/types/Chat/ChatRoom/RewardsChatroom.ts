import {
  LinkActionMessage,
  MediaMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
} from '../Message';

import { ChatRoomBase } from './ChatRoomBase';

interface RewardsChatroom extends ChatRoomBase {
  type: 'REWARDS';
  lastMessageDetails?:
    | MediaMessage
    | ReplyMediaMessage
    | TextMessage
    | ReplyTextMessage
    | LinkActionMessage
    | null;
}

export type { RewardsChatroom };
