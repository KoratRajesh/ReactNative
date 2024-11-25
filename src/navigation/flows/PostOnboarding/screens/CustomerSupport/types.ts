import { CustomerSupportFaq } from '@api';
import { CustomerSupportMessageList } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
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
    messageList: CustomerSupportMessageList;
  };
  CSChatMessages: undefined;
};
