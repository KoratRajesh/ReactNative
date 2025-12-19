import type {
  AskAQuestionMessage,
  IceBreakerMessage,
  MediaMessage,
  MemeDropMessage,
  POVReplyMessage,
  ProfileSectionReplyMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
} from '../Message';

import type { ChatRoomBase } from './ChatRoomBase';

interface FriendChatRoom extends ChatRoomBase {
  type: 'FRIEND';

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
    | POVReplyMessage
    | ProfileSectionReplyMessage
    | null;
}

export type { FriendChatRoom };
