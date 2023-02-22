import type {
  MediaMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
} from '../Message';
import type { ChatRoomBase } from './ChatRoomBase';

interface OutreachChatRoom extends ChatRoomBase {
  type: 'OUTREACH';

  /**
   * @description
   * Contains all the data related to the last chat item/message exchanged in the same
   * chatroom.
   *
   * @remarks
   * Used to sort the chatrooms and show the last message in the chat list screen on the
   * app.
   */
  lastMessageDetails?:
    | MediaMessage
    | ReplyMediaMessage
    | TextMessage
    | ReplyTextMessage
    | null;
}

export type { OutreachChatRoom };
