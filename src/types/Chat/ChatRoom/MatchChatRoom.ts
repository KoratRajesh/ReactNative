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

import type { CamelCasedPropertiesDeep } from 'type-fest';
import type { ChatRoomBase } from './ChatRoomBase';
import type { ChatRoomRaw } from './ChatRoomRaw';
import type { MatchReason } from '../../Match';
import { MatchActionType } from './CustomerSupportChatRoom';

type MatchChatRoomAttributesRaw = Pick<ChatRoomRaw, 'humor_match_percentage'>;
type MatchChatRoomAttributes =
  CamelCasedPropertiesDeep<MatchChatRoomAttributesRaw>;

interface MatchChatRoom extends ChatRoomBase, MatchChatRoomAttributes {
  type: 'MATCH';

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

  /**
   * @description
   * An array containing all common swiped memes that made the match possible.
   *
   * @remarks In very rare cases, this could be empty.
   */
  matchReasonList: MatchReason[];
  u1MatchActionType?: MatchActionType;
  expireAfter?: number;
  activatedRematch?: Record<string, number>;
}

export type { MatchChatRoom };
