import type { CamelCasedPropertiesDeep } from 'type-fest';

import type { ChatRoomBase } from './ChatRoomBase';
import type { ChatRoomRaw } from './ChatRoomRaw';
import type { MatchReason } from '../../MatchReason';
import type {
  AskAQuestionMessage,
  IceBreakerMessage,
  MediaMessage,
  MemeDropMessage,
  ReplyMediaMessage,
  ReplyTextMessage,
  TextMessage,
} from '../Message';

type GoldenMatchAttributesRaw = Pick<
  ChatRoomRaw,
  'humor_match_percentage' | 'not_show_golden_match'
>;
type GoldenMatchAttributes = CamelCasedPropertiesDeep<GoldenMatchAttributesRaw>;

interface GoldenMatchChatRoom extends ChatRoomBase, GoldenMatchAttributes {
  type: 'GOLDEN_MATCH';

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

  /**
   * @description
   * An array containing all common swiped memes that made the match possible.
   */
  matchReasonList?: MatchReason[];
}

export type { GoldenMatchChatRoom };
