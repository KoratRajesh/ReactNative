import { CustomerSupportFaq } from '@api';

export type Props = {
  selectedFaq: string;
  onPressFaq: (faq: CustomerSupportFaq) => void;
};
