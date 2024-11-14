import { SendCSMessageAPIMessage } from '../chat/customer-support/types';

export type CustomerSupportFaq = {
  category: string;
  question: string;
  answer: string;
  cta_text: string;
  show_chat_with_us: boolean;
  only_for_search: boolean;
  cta_details: {
    text: string;
    action: CsFaqAction;
    show: boolean;
  };
  emoji: string;
};

export type CsFaqAction =
  | 'navigate_to_meme_vibe'
  | 'add_screenshot_for_order_receipt'
  | 'navigate_to_monetisation_SUBSCRIPTION'
  | 'navigate_to_monetisation_READ_RECEIPT'
  | 'navigate_to_tnc'
  | 'present_invite_friends_sheet'
  | 'navigate_to_profile_edit'
  | 'present_video_modal'
  | 'navigate_to_settings_NOTIFICATIONS'
  | 'navigate_to_profile_verify'
  | 'navigate_to_profile_view'
  | 'navigate_to_preferences';

export type CustomerSupportFaqPayload = {
  authToken: string;
};

export type CustomerSupportFaqResponse = {
  success: true;
  data: CustomerSupportFaq[];
};

export type SearchCustomerSupportFaqPayload = {
  query: string;
  authToken: string;
};

export type SearchCustomerSupportFaqResponse = {
  success: boolean;
  data: CustomerSupportFaq[];
};

export type CreateCSTicketPayload = {
  authToken: string;
  messageDetails?: {
    chatRoomId: string;
    sentFrom: string;
    message: SendCSMessageAPIMessage;
  };
  l1Tag: string;
};

export type CreateCSTicketResponse = {
  success: boolean;
};
