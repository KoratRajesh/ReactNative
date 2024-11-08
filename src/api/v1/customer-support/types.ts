export type CustomerSupportFaq = {
  category: string;
  question: string;
  answer: string;
  cta_text: string;
  show_chat_with_us: boolean;
  only_for_search: boolean;
  cta_details: {
    text: string;
    action: string;
    show: boolean;
  };
  emoji: string;
};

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
