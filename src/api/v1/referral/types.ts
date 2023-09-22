import { CamelCasedPropertiesDeep } from 'type-fest';

export type FetchReferralCardPayload = {
  authToken: string;
};

export type ReferralRaw = {
  title: string;
  body: string;
  progress_bar_details: {
    invited_count: number;
    total_count: number;
  };
  premium_bought_user_count: number;
};

export type FetchReferralCardResponse = {
  success: true;
  data: ReferralRaw;
};

export type Referral = CamelCasedPropertiesDeep<ReferralRaw>;
