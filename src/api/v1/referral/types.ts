import { CamelCasedPropertiesDeep } from 'type-fest';

export type FetchReferralCardPayload = {
  authToken: string;
};

export type ReferralRaw = {
  title: string;
  body: string;
  progress_bar_details: {
    invited_count: number;
    max_count: number;
  };
  premium_bought_user_count: number;
  cta_text: string;
  share_message: string;
};

export type FetchReferralCardResponse = {
  success: boolean;
  data: ReferralRaw;
};

export type Referral = CamelCasedPropertiesDeep<ReferralRaw>;
