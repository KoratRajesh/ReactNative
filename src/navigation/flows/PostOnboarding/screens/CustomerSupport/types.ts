import { CustomerSupportFaq } from '@api';
import { UserSentMessage } from '@types';

export const CSScreenRoutes = ['CsFaq'] as const;
export type CsScreenRoute = typeof CSScreenRoutes[number];
export type CsAdminMessage = UserSentMessage['content'];
export type CsScreenStackParamList = {
  CsFaq: undefined;
  ReportCSBug: undefined;
  CsFaqAnswer: {
    faqs: CustomerSupportFaq[];
    searchQuery?: string;
  };
  CsAdminMessages: {
    messageList: {
      type: 'text' | 'media';
      content?: string;
      contentType?: 'image' | 'video' | 'gif';
      mediaUri?: string;
    }[];
  };
};
