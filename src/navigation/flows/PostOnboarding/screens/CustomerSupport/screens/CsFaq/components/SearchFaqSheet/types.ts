import { CustomerSupportFaq } from '@api';

export type Props = {
  onSubmitSearch: (search: string, data: CustomerSupportFaq[]) => void;
};
