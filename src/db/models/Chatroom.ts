import { Model } from '@nozbe/watermelondb';
import { text, json, field } from '@nozbe/watermelondb/decorators';

const sanitizeChatroom = (json) => json;
export default class Chatroom extends Model {
  static table = 'chatrooms';

  @text('chatroom_id') chatroomId;
  @json('chatroom', sanitizeChatroom) chatMessage;
  @field('last_message_time') lastMessageTime;
  @field('is_bff_match') isBffMatch;
  @text('type') type;
  @field('is_archived') date;
}
