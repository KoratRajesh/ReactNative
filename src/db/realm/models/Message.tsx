// import { Object, ObjectSchema } from 'realm';

export class Message {
  chatroomId: string;
  //chat Message Object stored as a String. need to find a better way if possible
  chatMessage: string;
  messageId: string;
  status: string;
  createdAt: number;
  updatedAt: number;
  type: string;
  static schema = {
    name: 'Message',
    properties: {
      chatroomId: { type: 'string' },
      chatMessage: { type: 'string' },
      messageId: { type: 'string' },
      status: { type: 'string' },
      createdAt: { type: 'double' },
      updatedAt: { type: 'double' },
      type: { type: 'string' },
    },
    primaryKey: 'messageId',
  };
}
