import type { CamelCasedPropertiesDeep } from 'type-fest';

interface ChatRoomUserRaw {
  first_name: string;
  last_read_time?: number;

  profile_pic_data: string;
  user_id: number;
  we_met_state?: string;
  /**
   * @description Indicates that user is a "Catfish user"
   *
   * @remarks
   * - Enabled by backend when the other user in the chatroom has been reported even once
   *   for any catfishing activity.
   * - When value is `true`, the other user sees "Catfish Alert" dialog through which they
   *   can also report this user for catfish activity.
   */
  show_suspicious_activity_prompt?: boolean;

  // TODO: Fill `we_met_state` and `we_met_walkover_state`
}

interface ChatRoomUser
  extends CamelCasedPropertiesDeep<Omit<ChatRoomUserRaw, 'profile_pic_data'>> {
  profilePicUrl: string;
}

export type { ChatRoomUser, ChatRoomUserRaw };
