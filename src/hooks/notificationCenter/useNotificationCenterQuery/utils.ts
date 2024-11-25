import { NotificationCenterItem, NotificationCenterItemRaw } from './types';

const transformRawNotification = ({
  item,
}: {
  item: NotificationCenterItemRaw;
}): NotificationCenterItem => {
  return {
    body: item.body.map((a) => {
      return {
        color: a.color,
        style: a.style,
        text: a.text,
      };
    }),
    category: item.category,
    categoryId: item.category_id,
    createdAt: item.created_at,
    group: item.group,
    iconMeta: {
      layout: item.icon_meta.layout,
      icons: item.icon_meta.icons.map((icon) => {
        return {
          content: icon.content,
          type: icon.type,
        };
      }),
    },
    isDeleted: item.is_deleted,
    notificationId: item.notification_id,
    updatedAt: item.updated_at,
    cta: item.cta
      ? {
          action: item.cta?.action,
          body: item.cta?.body,
          details: {
            chatroomId: item.cta?.details?.chatroom_id,
            messageId: item.cta?.details?.message_id,
            communityIdentifier: item.cta?.details?.community_identifier,
            messagesList: item.cta?.details?.messages_list,
          },
        }
      : undefined,
    expireAt: item.expire_at,
    topic: item.topic,
    hiddenForUserIds: item.hidden_for_user_ids,
  };
};

export { transformRawNotification };
