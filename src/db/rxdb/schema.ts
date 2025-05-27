import { RxJsonSchema } from 'rxdb';

export const notificationSchema: RxJsonSchema<{
  notificationId: string;
  notification: string;
  createdAt: number;
  updatedAt: number;
  expireAt: number;
  isDeleted: boolean;
}> = {
  title: 'notification schema',
  version: 0,
  primaryKey: 'notificationId',
  type: 'object',
  properties: {
    notificationId: {
      type: 'string',
      maxLength: 100,
    },
    notification: {
      type: 'string',
    },
    createdAt: {
      type: 'number',
    },
    updatedAt: {
      type: 'number',
    },
    expireAt: {
      type: 'number',
    },
    isDeleted: {
      type: 'boolean',
      default: false,
    },
  },
  required: [
    'notificationId',
    'notification',
    'createdAt',
    'updatedAt',
    'expireAt',
  ],
};

export const messageSchema: RxJsonSchema<{
  messageId: string;
  chatroomId: string;
  chatMessage: string;
  status: string;
  createdAt: number;
  updatedAt: number;
  type: string;
}> = {
  title: 'message schema',
  version: 0,
  primaryKey: 'messageId',
  type: 'object',
  properties: {
    messageId: {
      type: 'string',
      maxLength: 100,
    },
    chatroomId: {
      type: 'string',
    },
    chatMessage: {
      type: 'string',
    },
    status: {
      type: 'string',
    },
    createdAt: {
      type: 'number',
    },
    updatedAt: {
      type: 'number',
    },
    type: {
      type: 'string',
    },
  },
  required: [
    'messageId',
    'chatroomId',
    'chatMessage',
    'status',
    'createdAt',
    'updatedAt',
    'type',
  ],
};

export const chatMessageMediaSchema: RxJsonSchema<{
  messageId: string;
  width: number;
  height: number;
}> = {
  title: 'chat message media schema',
  version: 0,
  primaryKey: 'messageId',
  type: 'object',
  properties: {
    messageId: {
      type: 'string',
      maxLength: 100,
    },
    width: {
      type: 'number',
    },
    height: {
      type: 'number',
    },
  },
  required: ['messageId', 'width', 'height'],
};

export const chatroomSchema: RxJsonSchema<{
  chatroomId: string;
  chatroom: string;
  lastMessageTime?: number;
  type: string;
  isArchived: boolean;
  lastMessageDetails?: string;
  isDeleted: boolean;
  isEmpty?: boolean;
}> = {
  title: 'chatroom schema',
  version: 0,
  primaryKey: 'chatroomId',
  type: 'object',
  properties: {
    chatroomId: {
      type: 'string',
      maxLength: 100,
    },
    chatroom: {
      type: 'string',
    },
    lastMessageTime: {
      type: 'number',
    },
    type: {
      type: 'string',
    },
    isArchived: {
      type: 'boolean',
    },
    lastMessageDetails: {
      type: 'string',
    },
    isDeleted: {
      type: 'boolean',
    },
    isEmpty: {
      type: 'boolean',
    },
  },
  required: ['chatroomId', 'chatroom', 'type', 'isArchived', 'isDeleted'],
};
