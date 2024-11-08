import { CustomerSupportFaq } from '@api';

export const CSScreenRoutes = ['CsFaq'] as const;
export type CsScreenRoute = typeof CSScreenRoutes[number];

export type CsScreenStackParamList = {
  CsFaq: undefined;
  CsFaqAnswer: {
    faqs: CustomerSupportFaq[];
    searchQuery?: string;
  };
};
