// import { Object, ObjectSchema } from 'realm';

export class NotificationItem {
  notification: string;
  notificationId: string;
  createdAt: number;
  isDeleted: boolean;
  updatedAt: number;
  expireAt: number;

  static schema = {
    name: 'NotificationItem',
    properties: {
      notification: { type: 'string' },
      notificationId: { type: 'string' },
      createdAt: { type: 'double' },
      updatedAt: { type: 'double' },
      expireAt: { type: 'double' },
      isDeleted: { type: 'bool', default: false },
    },
    primaryKey: 'notificationId',
  };
}
