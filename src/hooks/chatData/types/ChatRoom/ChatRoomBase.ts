interface UserRaw {
  first_name: string;
  last_read_time: number;
  profile_pic_data: string;
  user_id: number;

  /**
   * @description Indicates that user is a "Catfish user"
   *
   * @remarks
   * - Enabled by backend when the other user in the chatroom has been reported even once
   *   for any catfishing activity.
   * - When value is `true`, the other user sees "Catfish Alert" dialog through which they
   *   can also report this user for catfish activity.
   */
  show_suspicious_activity_prompt: boolean;

  // TODO: Fill `we_met_state` and `we_met_walkover_state`
}

interface ChatRoomBaseRaw {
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
   * @description Flag denoting whether this chatroom has any message exchanged.
   *
   * @remarks When the value is `true`, the chatroom is seen in "New Matches" section.
   */
  is_empty: boolean;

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

export type { ChatRoomBaseRaw };
