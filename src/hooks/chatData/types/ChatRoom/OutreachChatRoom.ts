import { ChatRoomBaseRaw } from './ChatRoomBase';
import { MediaMessageRaw, TextMessageRaw } from '../Message';

export interface OutreachChatRoomRaw extends ChatRoomBaseRaw {
  /**
   * @description Flag denoting whether the chatroom is still active.
   *
   * @remarks
   * A user can only interact with an active chatroom on the App Side. If the value is
   * `false`, the user should not see the chatroom.
   */
  is_active: true;

  /**
   * @description
   * Flag denoting whether this chatroom is between users who are friends and not matches.
   *
   * @remarks
   * Two users are marked friends when one of them happens to install the using the
   * AppsFlyer link sent by the other. These chatrooms are immediately created after the
   * other user creates the profile.
   */
  is_bff_match: false;

  /** @description Flag denoting whether this is the Schmooze Outreach chatroom. */
  is_team_schmooze: true;

  /**
   * @description
   * Contains all the data related to the last chat item/message exchanged in the same
   * chatroom.
   *
   * @remarks
   * Used to sort the chatrooms and show the last message in the chat list screen on the
   * app.
   */
  last_message_details:
    | MediaMessageRaw<'message'>
    | MediaMessageRaw<'repliedMessage'>
    | TextMessageRaw<'message'>
    | TextMessageRaw<'repliedMessage'>;
}
