import {
  FlowScreenProductsResponseRaw,
  ProfileLandingConfigRaw,
} from '@api/v1/products/types';

import { MemeInsightRaw } from '@api/v2/meme-insights/types';
import { PurchasableGroupTypes } from './Product';

export interface Intervention {
  api_fetch_meta: ApiFetchMeta;
  created_at: number;
  consumed_at: number;
  expire_at: number;
  intervention_id: string;
  is_consumed: boolean;
  is_deleted: boolean;
  modal_meta: ModalMeta;
  priority: number;
  subtype: string;
  type: string;
  updated_at: number;
  deleted_at?: number;
  identifier: string;
}

export interface ApiFetchMeta {
  api_type: string;
  fetch_api: boolean;
}

export interface ModalMeta {
  body_1: string;
  body_2: string;
  body_3: string;
  show_modal: boolean;
  title: string;
  other_meta?: {
    city?: string;
    old_bs_score: number;
    new_bs_score: number;
    chatroom_id: string;
    other_user_id: number;
    other_user_name: string;
    other_user_pic_url: string;
    logo?: string;
    media_url?: string;
    insight_data?: MemeInsightRaw;
    direction?: string;
    highlighted_words?: string[];
    expiry_time?: number;
    show_shortcut_nudge?: boolean;
    successful_matches?: { photo_url: string }[];
    views_count?: number;
    boost_reach_text?: string;
    validity_type?: string;
    items_available?: number;
    items_allocated?: number;
    //dropoff screen info
    is_ios_subscription_offers_enabled: boolean;
    profile_landing_config?: ProfileLandingConfigRaw;
    flow_details: {
      [key: string]: FlowScreenProductsResponseRaw[] | null;
    };
    ai_profile_assistant_available?: boolean;
    free_bio_assistant_available?: boolean;
    price?: number;
    seconds_available?: number;
    group_type?: PurchasableGroupTypes;
    features_used?: PurchasableGroupTypes[];
    chats_vibed?: number;
    num_matches?: number;
    hopium_score?: number;
    num_days?: number;
    total_chatrooms?: number;
    stats?: {
      type: string;
      label: string;
      value: string;
      suffix: string;
    }[];
    interview_type?: 'about_me' | 'ideal_match';
  };
}
