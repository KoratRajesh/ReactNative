import { ChatRoomBaseRaw } from './ChatRoomBase';
import {
  AskAQuestionMessageRaw,
  IceBreakerMessageRaw,
  MediaMessageRaw,
  MemeDropMessageRaw,
  TextMessageRaw,
} from '../Message';

interface MatchReasonRaw {
  content_url: string;
  post_id: number;
  title: string;

  /**
   * @description
   * Describes why the particular meme (provided via `content_url`) is a reason for match.
   */
  desc: string;
}

interface MatchChatRoomRaw extends ChatRoomBaseRaw {
  /**
   * @description Percent value denoting the "Humor Compatibility" between two users.
   *
   * @remarks This value goes directly in the Humor Match Card.
   */
  humor_match_percentage: string;

  /**
   * @description Flag denoting whether the chatroom is still active.
   *
   * @remarks
   * A user can only interact with an active chatroom on the App Side. If the value is
   * `false`, the user should not see the chatroom.
   */
  is_active: boolean;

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
  is_team_schmooze: false;

  /** @description Flag denoting whether this is a golden match. */
  is_golden_match: boolean;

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
    | AskAQuestionMessageRaw
    | IceBreakerMessageRaw
    | MemeDropMessageRaw
    | MediaMessageRaw<'message'>
    | MediaMessageRaw<'repliedMessage'>
    | TextMessageRaw<'message'>
    | TextMessageRaw<'repliedMessage'>;

  /**
   * @description
   * An array containing the User IDs who have already seen the "Golden Match Celebration"
   * screen.
   */
  match_reasons: MatchReasonRaw[];

  /**
   * @description
   * An array containing the User IDs who have already seen the "Golden Match Celebration"
   * screen.
   */
  not_show_golden_match: number[];
}

export type { MatchChatRoomRaw };
