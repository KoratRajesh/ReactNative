import { ChatMessageRaw } from './ChatMessage';
import { MatchReasonRaw } from './MatchReason';
import { UserRaw } from './User';

export interface ChatRoomRaw<T extends 'match' | 'friend' | 'customerSupport'> {
  /**
   * @description
   * Epoch timestamp for the time at which the match became successful i.e., when both
   * users schmoozed each other.
   */
  created_on: number;

  /**
   * @description
   * UUID assigned to the chatroom when it is created (when match became successful).
   */
  chatroom_id: number;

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
  is_bff_match: T extends 'friend' ? true : false;

  /**
   * @description Flag denoting whether this chatroom has any message exchanged.
   *
   * @remarks When the value is `true`, the chatroom is seen in "New Matches" section.
   */
  is_empty: boolean;

  /** @description Flag denoting whether this is a golden match. */
  is_golden_match: boolean;

  /** @description Flag denoting whether this is the Schmooze Outreach chatroom. */
  is_team_schmooze: T extends 'customerSupport' ? true : false;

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
    | ChatMessageRaw<'message'>
    | ChatMessageRaw<'repliedMessage'>;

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

  /**
   * @description
   * Array containing all the participating users' ID. At the time of this document's
   * creation, only 2 users will be in a single chatroom. Hence, this array will always
   * contain 2 userIDs.
   */
  user_ids: number[];

  /**
   * @description
   * List of users where each entity in array holds information about one user.
   */
  users: UserRaw[];
}
