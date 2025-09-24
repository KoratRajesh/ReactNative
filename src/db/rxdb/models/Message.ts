import { RxJsonSchema } from 'rxdb';
import { DBMessage } from '../../../types';

export const messageSchema: RxJsonSchema<DBMessage> = {
  title: 'Message Schema',
  description: 'Schema for chat messages',
  version: 0,
  primaryKey: 'messageId',
  type: 'object',
  properties: {
    chatroomId: {
      type: 'string',
      maxLength: 100,
      description: 'ID of the chatroom this message belongs to'
    },
    chatMessage: {
      type: 'string',
      maxLength: 10000,
      description: 'The message content stored as a string'
    },
    messageId: {
      type: 'string',
      maxLength: 100,
      description: 'Unique identifier for the message'
    },
    status: {
      type: 'string',
      maxLength: 50,
      description: 'Status of the message'
    },
    createdAt: {
      type: 'number',
      minimum: 0,
      maximum: 9999999999999,
      multipleOf: 1,
      description: 'Timestamp when the message was created'
    },
    updatedAt: {
      type: 'number',
      minimum: 0,
      maximum: 9999999999999,
      multipleOf: 1,
      description: 'Timestamp when the message was last updated'
    },
    type: {
      type: 'string',
      maxLength: 50,
      description: 'Type of the message'
    }
  },
  required: ['chatroomId', 'chatMessage', 'messageId', 'status', 'createdAt', 'updatedAt', 'type'],
  indexes: [
    ['chatroomId'],
    ['createdAt'],
    ['status'],
    ['type'],
  ]
};

export type MessageDocument = DBMessage;
