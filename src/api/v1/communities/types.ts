export type FetchIosNotificationPreferencesResponse = {
  success: boolean;
  data: {
    preferences: {
      new_messages: boolean;
      replies_on_message: boolean;
      reactions_on_message: boolean;
    };
  };
};

export type FetchIosNotificationPreferencesPayload = {
  authToken: string;
};

export type UpdateIosNotificationPreferencesPayload = {
  authToken: string;
  payload: {
    preferences: {
      new_messages: boolean;
      replies_on_message: boolean;
      reactions_on_message: boolean;
    };
  };
};
