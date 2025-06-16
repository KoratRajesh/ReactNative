type NotificationChannelRawResponse = {
  data: {
    channel_groups: {
      id: string;
      name: string;
      channels: {
        id: string;
        name: string;
        channel_group_id: string;
        importance: string;
      }[];
    }[];
  };
};
export type FetchIOSNotifChannelGroupsResponse = {
  success: boolean;
  data: {
    channel_groups: {
      id: string;
      name: string;
      channels: {
        id: string;
        name: string;
        is_notification_on: boolean;
        importance: string;
      }[];
    }[];
  };
};
export { NotificationChannelRawResponse };
