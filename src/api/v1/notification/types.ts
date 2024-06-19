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

export { NotificationChannelRawResponse };
