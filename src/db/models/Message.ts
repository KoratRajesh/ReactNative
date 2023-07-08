import { Model } from '@nozbe/watermelondb';
import { text, date, json, field } from '@nozbe/watermelondb/decorators';

const sanitizeMessage = (json) => json;
export default class Message extends Model {
  static table = 'messages';

  @text('chatroom_id') chatroomId;
  @json('chat_message', sanitizeMessage) chatMessage;
  @text('doc_id') docId;
  @text('status') status;
  @date('date') date;
  @field('time') time;
}
