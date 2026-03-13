import { CamelCasedPropertiesDeep } from 'type-fest';

export type FetchReferralCardPayload = {
  authToken: string;
};

export type ReferralRaw = {
  title: string;
  header: string;
  icon: string;
  gift_image_url: string;
  subtitle: string;
  bottom_sheet_subtitle: string;
  bottom_sheet_title: string;
  user_variant: string;
  bottom_sheet_gift: string;
  progress_bar_details?: {
    invited_count: number;
    max_count: number;
  };
  premium_bought_user_count: number;
  cta: string;
  share_message: string;
  is_eligible: boolean;
  misc_info: string;
  shared_profiles: { name: string; profile_pic: string }[];
  bottom_sheet_header: string;
};

export type FetchReferralCardResponse = {
  success: boolean;
  data: ReferralRaw;
};

export type Referral = CamelCasedPropertiesDeep<ReferralRaw>;
