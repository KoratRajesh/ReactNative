import { CustomerSupportFaq } from '@api';
import { Media, UserSentMessage } from '@types';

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
  CSChatMessages: undefined;
  MessageMedia: { media: Media<'image'> | Media<'video'> };
};
