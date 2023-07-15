import { Model } from '@nozbe/watermelondb';
import { text, json, field } from '@nozbe/watermelondb/decorators';

const sanitizeMessage = (json) => json;
export default class Message extends Model {
  static table = 'messages';

  @text('chatroom_id') chatroomId;
  @json('chat_message', sanitizeMessage) chatMessage;
  @text('message_id') messageId;
  @text('status') status;
  @field('created_at') createdAt;
  @field('updated_at') updatedAt;
  @text('type') type;
}
