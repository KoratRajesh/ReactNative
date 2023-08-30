import { Model } from '@nozbe/watermelondb';
import { text, json, field } from '@nozbe/watermelondb/decorators';

const sanitizeChatroom = (json) => json;
export default class Chatroom extends Model {
  static table = 'chatrooms';

  @text('chatroom_id') chatroomId;
  @json('chatroom', sanitizeChatroom) chatroom;
  @field('last_message_time') lastMessageTime;
  @text('type') type;
  @field('is_archived') isArchived;
  @json('last_message_details', sanitizeChatroom) lastMessageDetails;
  @field('is_deleted') isDeleted;
}
