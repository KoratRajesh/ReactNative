import { UserSentMessage } from '@types';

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

export type CommunityChatReportPayload = {
  authToken: string;
  payload: {
    community_identifier: string;
    message_content?: string;
    message_id?: string;
    message_type?: UserSentMessage['type'];
    report_reason: string;
    report_reason_more_text?: string;
    report_sub_reason: string;
    reported_from: string;
    sender_id: number;
  };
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
