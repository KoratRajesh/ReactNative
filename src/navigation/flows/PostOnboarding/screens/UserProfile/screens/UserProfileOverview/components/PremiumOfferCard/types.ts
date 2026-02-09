export type Props = {
  offerGroupType?:
    | 'SUBSCRIPTION'
    | 'SUBSCRIPTION_PLUS'
    | 'SUBSCRIPTION_VIP'
    | 'ALL';
  bgUrl?: string;
  dismissModal: () => void;
  discount?: number;
  subTitle: React.ReactNode;
  offerDisplayText?: string;
};
