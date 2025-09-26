import type {
  MediaMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
} from '../Message';
import { CsQueryInitiationMessage } from '../Message/UserSentMessage';
import type { ChatRoomBase } from './ChatRoomBase';

export type LastMessageDetails =
  | MediaMessage
  | ReplyMediaMessage
  | TextMessage
  | ReplyTextMessage
  | CsQueryInitiationMessage
  | null;

export type TicketStatus = 'OPEN' | 'ASSIGNED' | 'RESOLVED';
export type MatchActionType = 'NORMAL' | 'COMPLIMENT' | 'SUPERLIKE' | 'POKE';

interface CustomerSupportChatRoom extends ChatRoomBase {
  type: 'CUSTOMER_SUPPORT';

  /**
   * @description
   * Contains all the data related to the last chat item/message exchanged in the same
   * chatroom.
   *
   * @remarks
   * Used to sort the chatrooms and show the last message in the chat list screen on the
   * app.
   */
  lastMessageDetails?: LastMessageDetails;
  queryStatus?: TicketStatus;
}

export type { CustomerSupportChatRoom };
