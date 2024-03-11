import { Object, ObjectSchema } from 'realm';

export class Message extends Object<Message> {
  chatroomId: string;
  chatMessage: string;
  messageId: string;
  status: string;
  createdAt: number;
  updatedAt: number;
  type: string;
  static schema: ObjectSchema = {
    name: 'Message',
    properties: {
      chatroomId: { type: 'string' },
      chatMessage: { type: 'string' },
      messageId: { type: 'string', indexed: true },
      status: { type: 'string' },
      createdAt: { type: 'double' },
      updatedAt: { type: 'double' },
      type: { type: 'string' },
    },
    primaryKey: 'messageId',
  };
}
