import type { ChatRoomBase } from './ChatRoomBase';

import type {
  AskAQuestionMessage,
  IceBreakerMessage,
  MediaMessage,
  MemeDropMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
} from '../Message';

interface ExternalChatroom extends ChatRoomBase {
  type: 'EXTERNAL';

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
    | AskAQuestionMessage
    | IceBreakerMessage
    | MemeDropMessage
    | MediaMessage
    | ReplyMediaMessage
    | TextMessage
    | ReplyTextMessage
    | null;
}

export type { ExternalChatroom };
