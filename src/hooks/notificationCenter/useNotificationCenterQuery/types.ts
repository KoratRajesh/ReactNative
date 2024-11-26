import { CsNotifMessage, CsNotifMessageRaw } from '@types';

export type NotificationCenterItemRaw = {
  created_at: number;
  updated_at: number;
  category: string;
  category_id: string;
  group: string;
  is_deleted: boolean;
  notification_id: string;
  body: { color: string; style: NotificationTextStyle; text: string }[];
  icon_meta: {
    layout: string;
    icons: { type: 'url' | 'unicode'; content: string }[];
  };
  cta?: {
    action: string;
    body: {
      color: string;
      style: NotificationTextStyle;
      text: string;
    }[];
    details: {
      chatroom_id?: string;
      message_id?: string;
      community_identifier?: string;
      messages_list?: CsNotifMessageRaw[];
    };
  };
  expire_at?: number;
  topic?: string;
  hidden_for_user_ids?: number[];
};

export type NotificationCenterItem = {
  createdAt: number;
  updatedAt: number;
  category: string;
  categoryId: string;
  group: string;
  isDeleted: boolean;
  notificationId: string;
  body: { color: string; style: NotificationTextStyle; text: string }[];
  iconMeta: {
    layout: string;
    icons: { type: 'url' | 'unicode'; content: string }[];
  };
  topic?: string;
  cta?: {
    action: string;
    body: {
      color: string;
      style: NotificationTextStyle;
      text: string;
    }[];
    details: {
      chatroomId?: string;
      messageId?: string;
      communityIdentifier?: string;
      messagesList?: CsNotifMessage[];
    };
  };
  expireAt?: number;
  hiddenForUserIds?: number[];
};

export enum NotificationTextStyle {
  GTMaruLight = 'GTMaru-Light',
  GTMaruMedium = 'GTMaru-Medium',
  GTMaruBold = 'GTMaru-Bold',
}

export type CustomerSupportMessageList = {
  type: 'media' | 'text';
  content?: string;
  content_type?: 'image' | 'video';
  url?: string;
}[];
