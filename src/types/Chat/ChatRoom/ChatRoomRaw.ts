import { MatchActionType, TicketStatus } from './CustomerSupportChatRoom';

import type { ChatRoomUserRaw } from '../User';
import type { MatchReasonRaw } from '../../Match';
import type { MessageRaw } from '../Message';

interface ChatRoomRaw {
  archived?: number[];

  /** @description Epoch timestamp for the time at which the chatroom was created. */
  created_on: number;

  /** @description UUID assigned to the chatroom when it is created. */
  chatroom_id: string;

  /**
   * @description Identifies the category to which the chatroom belongs.
   *
   * @remarks This property is not available in "customer support" chatrooms.
   */
  doc_type:
    | 'MATCH'
    | 'BFF_MATCH'
    | 'GOLDEN_MATCH'
    | 'OUTREACH'
    | 'EXTERNAL'
    | 'CUSTOMER_SUPPORT'
    | 'REWARDS';

  /**
   * @description Percent value denoting the "Humor Compatibility" between two users.
   *
   * @remarks Only applicable in "match chatrooms".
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

  /** @description Flag denoting whether this chatroom has any message exchanged. */
  is_empty: boolean;

  /**
   * @description
   * Contains all the data related to the last chat item/message exchanged in the same
   * chatroom.
   *
   * @remarks
   * Used to sort the chatrooms and show the last message in the chat list screen on the
   * app.
   */
  last_message_details: MessageRaw;

  /**
   * @description
   * An array containing all common swiped memes that made the match possible.
   *
   * @remarks
   * - Only applicable in "match chatrooms".
   * - Could be `undefined` in very rare cases (in match chatroom ofcourse).
   */
  match_reasons?: MatchReasonRaw[];

  /**
   * @description
   * An array containing the User IDs who have already seen the "Golden Match Celebration"
   * screen.
   *
   * @remarks Only applicable in "golden match chatrooms"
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
   * List of user entity where each entity holds some (and not all) information related to
   * given user.
   */
  users: ChatRoomUserRaw[];

  is_deleted?: boolean;

  invisible_to_user_ids?: number[];
  dismissed_user_ids?: number[];

  activated_read_receipts?: Map<string, boolean>;

  shown_read_receipt_prompt?: number[];

  shown_read_receipt_second_nudge?: number[];
  read_receipt_prompt_timestamps?: Record<string, number>;
  is_closed: boolean;
  query_status?: TicketStatus;
  seen_pickup_line_nudge?: number[];
  is_input_disabled?: boolean;
  u1_match_action_type?: MatchActionType;
  expire_after?: number;
  activated_rematch?: Record<string, number>;
  feature_flags?: {
    view_once_photo_enabled?: boolean;
    multiple_photos_enabled?: boolean;
  };
}

export type { ChatRoomRaw };
