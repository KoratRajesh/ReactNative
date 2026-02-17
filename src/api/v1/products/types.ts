import { CamelCasedPropertiesDeep } from 'type-fest';
import { PurchasableGroupTypes } from '@types';

export type IOfferFlow = 'EXHAUSTION' | 'INTERVENTION' | 'PREMIUM_NUDGE';
export type BaseFetchPayload = {
  authToken: string;
};

export type AvailableItemRaw = {
  items_allocated?: {
    compliment: number;
    superlike: number;
    two_x_memes: number;
    read_receipt: number;
    shortcut_profile: number;
    rematch: number;
    candle: number;
    chocolate: number;
    crown: number;
    rose: number;
    notebook: number;
    tea: number;
    thuglife_specs: number;
    tissue_box: number;
    ai_message: number;
    poke: number;
    boost_profile: number;
    ai_profile_assistant?: number;
    boost_profile_1_day: number;
    ai_call_second?: number;
    travel_pass?: number;
    u1_ai_search_reveal?: number;
    undo_snooze?: number;
    sy_unlimited_likes?: number;
    sy_advanced_filter?: number;
    incognito_mode?: number;
    unlimited_rematch?: number;
    ai_bio_assistant?: number;
    ai_photo_picker?: number;
  };
  items_available?: {
    superlike: number;
    compliment: number;
    two_x_memes: number;
    read_receipt: number;
    shortcut_profile: number;
    rematch: number;
    candle: number;
    chocolate: number;
    crown: number;
    notebook: number;
    tea: number;
    thuglife_specs: number;
    tissue_box: number;
    ai_message: number;
    rose: number;
    poke: number;
    boost_profile: number;
    ai_profile_assistant?: number;
    boost_profile_1_day: number;
    ai_call_second?: number;
    travel_pass?: number;
    undo_snooze?: number;
    u1_ai_search_reveal?: number;
    sy_unlimited_likes?: number;
    sy_advanced_filter?: number;
    incognito_mode?: number;
    unlimited_rematch?: number;
    ai_bio_assistant?: number;
    ai_photo_picker?: number;
  };
  items_expire_at?: {
    travel_pass?: number;
    sy_unlimited_likes?: number;
    sy_advanced_filter?: number;
    undo_snooze?: number;
    incognito_mode?: number;
    ai_profile_assistant?: number;
    two_x_memes?: number;
    poke?: number;
    read_receipt?: number;
    superlike?: number;
    compliment?: number;
    boost_profile?: number;
    rematch?: number;
    ai_bio_assistant?: number;
    ai_photo_picker?: number;
  };
  premium_details?: {
    validity_type: string;
    subscription_start_date: string;
    subscription_end_date: string;
    available_on: string;
    sku_id: string;
    subscription_name: string;
    entitlement_id: number;
    auto_renew_enabled: boolean;
    renewal_date: string;
    items?: {
      item_limit_type: string;
      item_limit: number;
      name: string;
      item_info: string;
    }[];
    validity_count: number;
    price: number;
    content_group_type: string;
    group_type: string;
    items_expiry_info: string;
    base_plan_identifier: string;
  };
  other_active_renewable_subscription?: {
    validity_type: string;
    subscription_start_date: string;
    subscription_end_date: string;
    available_on: string;
    sku_id: string;
    subscription_name: string;
    entitlement_id: number;
    auto_renew_enabled: boolean;
    renewal_date: string;
    items?: {
      item_limit_type: string;
      item_limit: number;
      name: string;
      item_info: string;
    }[];
    validity_count: number;
    price: number;
    content_group_type: string;
    group_type: string;
    items_expiry_info: string;
    base_plan_identifier: string;
  };
  combos?: {
    validity_type: string;
    validity_count: number;
    group_type: PurchasableGroupTypes;
  }[];
};

export type AvailableItems = {
  itemsAllocated: {
    compliment: number;
    superlike: number;
    twoXMemes: number;
    readReceipt: number;
    candle: number;
    chocolate: number;
    crown: number;
    notebook: number;
    tea: number;
    thuglifeSpecs: number;
    tissueBox: number;
    rose: number;
    aiMessage: number;
    shortcutProfile: number;
    poke: number;
    rematch: number;
    boostProfile: number;
    boostProfile1Day: number;
    aiCallSecond: number;
    travelPass: number;
    undoSnooze: number;
    u1AiSearchReveal: number;
    aiProfileAssistant: number;
    syUnlimitedLikes?: number;
    syAdvancedFilter?: number;
    incognitoMode: number;
    unlimitedRematch: number;
    aiBioAssistant: number;
    aiPhotoPicker: number;
  };
  itemsAvailable: {
    superlike: number;
    compliment: number;
    twoXMemes: number;
    readReceipt: number;
    candle: number;
    chocolate: number;
    crown: number;
    notebook: number;
    tea: number;
    thuglifeSpecs: number;
    tissueBox: number;
    rose: number;
    aiMessage: number;
    shortcutProfile: number;
    poke: number;
    rematch: number;
    boostProfile: number;
    boostProfile1Day: number;
    aiCallSecond: number;
    travelPass: number;
    undoSnooze: number;
    u1AiSearchReveal: number;
    aiProfileAssistant: number;
    syUnlimitedLikes?: number;
    syAdvancedFilter?: number;
    incognitoMode: number;
    unlimitedRematch: number;
    aiBioAssistant: number;
    aiPhotoPicker: number;
  };
  premiumDetails: {
    validityType: string;
    subscriptionStartDate: string;
    subscriptionEndDate: string;
    availableOn: string;
    entitlementId: number;
    subscriptionName: string;
    autoRenewEnabled: boolean;
    renewalDate: string;
    skuId: string;
    validityCount: number;
    price: number;
    contentGroupType: string;
    groupType: PurchasableGroupTypes;
    itemsExpiryInfo: string;
    basePlanIdentifier: string;
    items?: {
      itemLimitType: string;
      itemLimit: number;
      name: string;
      itemInfo: string;
    }[];
  };
  otherActiveRenewableSubscription?: {
    validityType: string;
    subscriptionStartDate: string;
    subscriptionEndDate: string;
    availableOn: string;
    entitlementId: number;
    subscriptionName: string;
    autoRenewEnabled: boolean;
    renewalDate: string;
    skuId: string;
    validityCount: number;
    price: number;
    contentGroupType: string;
    groupType: PurchasableGroupTypes;
    itemsExpiryInfo: string;
    basePlanIdentifier: string;
    items?: {
      itemLimitType: string;
      itemLimit: number;
      name: string;
      itemInfo: string;
    }[];
  };
  hasPremium: boolean;
  itemsExpireAt?: {
    travelPass?: number;
    syUnlimitedLikes?: number;
    syAdvancedFilter?: number;
    undoSnooze?: number;
    incognitoMode?: number;
    aiProfileAssistant?: number;
    twoXMemes?: number;
    poke?: number;
    readReceipt?: number;
    superlike?: number;
    compliment?: number;
    boostProfile?: number;
    rematch?: number;
    aiBioAssistant?: number;
    aiPhotoPicker?: number;
  };
  combos?: {
    validityType: string;
    validityCount: number;
    groupType: PurchasableGroupTypes;
  }[];
};

export type CancelSubscriptionPayload = BaseFetchPayload & {
  entitlement_id: number;
  cancel_reason: string;
};

export type BaseSuccessResponse = {
  success: boolean;
};

export type FetchOneDayOfferResponse = {
  success: boolean;
  data: {
    is_ios_subscription_offers_enabled: boolean;
    profile_landing_config?: ProfileLandingConfigRaw;
    flow_details: {
      [key: string]: FlowScreenProductsResponseRaw[] | null;
    };
  };
};

export type DropoffTiggerPayload = {
  authToken: string;
  product_name:
    | 'shortcut_profile'
    | 'superlike'
    | 'compliment'
    | 'two_x_memes'
    | 'poke';
};

export type FetchAvailableItemsResponse = {
  success: boolean;
  data: AvailableItemRaw;
};

export type FetchConsumedAIProductsResponse = {
  success: boolean;
  data: AIProductsConsumption;
};

export type AIProductsConsumption = {
  rant: AIConsumptionDataRaw[];
  roast: AIConsumptionDataRaw[];
  cupid: AIConsumptionDataRaw[];
  sexual_wellness: AIConsumptionDataRaw[];
};

export interface AIConsumptionDataRaw {
  item_id: number;
  count: number;
  item_name: string;
  item_url: string;
}

export type PostPurchaseDropOffResponse = BaseSuccessResponse;
export type PostPurchaseDropOffPayload = BaseFetchPayload & {
  payload: PurchaseDropOffPayload;
};
export type PurchaseDropOffPayload = {
  drop_off_type: number;
  flow_name: string | null;
  other_user_id?: number;
  product_details: {
    base_plan_identifier: string | null;
    is_offer: boolean | null;
    offer_identifier: string | null;
    price: number | null;
    product_group_type: string | null;
    product_sku_id: string | null;
    product_type: string | null;
    validity_type: string | null;
  };
  screen_name: string | null;
  source_name: string;
  time_spent_ms: number;
};

export type SaveOfferInteractionPayload = BaseFetchPayload & {
  payload: {
    flow: IOfferFlow;
    action: 'DISMISSED' | 'PURCHASE_INITIATED';
    purchase_status: 'ERROR' | 'SUCCESS' | 'PENDING' | 'NA';
    offer_group_type: PurchasableGroupTypes;
    product_details?: {
      product_sku_id: string;
      base_plan_identifier: string;
      product_type: string;
    };
  };
};

export type FetchOfferLimitsPayload = BaseFetchPayload;

export type PostOfferLimitsPayload = BaseFetchPayload & {
  offer_group_name: OfferLimitName;
};

export type PostResetRenewalOfferPayload = BaseFetchPayload & {
  validity_type: string;
};

export type OfferLimitName = 'PREMIUM_OFFERS';

export type PostOfferLimitsResponse = BaseSuccessResponse;

export type FetchOfferLimitsResponseRaw = {
  success: boolean;
  data: {
    available_trigger_limits: {
      PREMIUM_OFFERS: number;
    };
  };
};

export type AIConsumptionData = CamelCasedPropertiesDeep<AIConsumptionDataRaw>;
export type FetchOfferLimitsResponse =
  CamelCasedPropertiesDeep<FetchOfferLimitsResponseRaw>;

export type FetchFlowProductsRawResponse = {
  success: boolean;
  data: {
    is_ios_subscription_offers_enabled: boolean;
    free_bio_assistant_available?: boolean;
    ai_profile_assistant_available?: boolean;
    profile_landing_config?: ProfileLandingConfigRaw;
    flow_details: {
      [key: string]: FlowScreenProductsResponseRaw[] | null;
    };
  };
};
export type ProfileLandingConfigRaw = {
  premium_offer_bubble_meta?: {
    show: boolean;
    discount_percentage: number;
    offer_expires_at: number;
    offer_type: string;
    bg_url?: string;
    offer_flow_name?: string;
    offer_group_type?:
      | 'SUBSCRIPTION'
      | 'SUBSCRIPTION_PLUS'
      | 'SUBSCRIPTION_VIP'
      | 'ALL';
    display_text?: string;
  };
  boost_1_day_offer_bubble_meta?: Boost1DayOfferBubbleMetaRaw;
};

export type Boost1DayOfferBubbleMetaRaw = {
  show: boolean;
  bg_url: string;
  offer_expires_at: number;
  cta_text_l1: string;
  price: string;
  flow: string;
};

export type FlowScreenProductsResponseRaw = {
  screen_name: string;
  template_details: TemplateDetailsRaw;
  product_details: ProductDetailsRaw[];
  ab_experiment?: AbExperimentRaw;
  offer_expires_at?: string;
};

// type TemplateId = 'PURCHASE_FLOW_TEMPLATE' | 'AI_GIFT_TEMPLATE' | string;

export type TemplateDetailsRaw = {
  template_id?: string;
  header_text?: string;
  other_meta: {
    body?: string;
    bg_url?: string;
    hero_lottie?: string;
    offer_sticker?: string;
    highlighted_words?: string[];
    item_selector_text?: string;
    item_description_text?: string;
    footer_meta?: {
      text: string;
      highlighted_words: string[];
    };
    header_url?: string;
    offer_expiry_position?: string;
    product_asset_url?: string;
    offer_details_text?: string;
    offer_expires_at?: number;
    flip_anim_assets?: {
      bg_url: string;
      gift_lottie: string;
    };
  };
  items?: TemplateItemsRaw[];
  products?: TemplateProductsDetailsRaw[];
  header_list?: HeaderListRaw[];
};

export type HeaderListRaw = {
  column_title: string;
  header_text: string;
  header_bg_url: string;
  group_type: PurchasableGroupTypes;
  header_image_url: string;
  title_text: string;
};

export type TemplateItemsRaw = {
  item_id?: number;
  item_name: string;
  item_info: string;
  tooltip_info: {
    title: string;
    description: string;
  };
};

export type TemplateProductsDetailsRaw = {
  hero_asset_url: string;
  product_name: string;
  product_desc: string;
  icon_asset_url: string;
  includes__qty: number;
  includes__unit: string;
};

export type ProductDetailsRaw = {
  product_sku_id: string;
  base_plan_identifier: string;
  type: 'CONSUMABLE' | 'SUBSCRIPTION' | 'NON_CONSUMABLE';
  group_type: PurchasableGroupTypes;
  validity_type: string;
  validity_count: number;
  discount_text: string;
  label: string;
  label_count: string;
  item_desc_url: string;
  items: {
    item_limit_type: string;
    item_limit: number;
    name: string;
    item_info: string;
  }[];
  price: number;
  price_per_unit: number;
  price_per_unit_suffix: string;
  price_before_discount: number;
  price_per_unit_before_discount: number;
  discount_percentage: number;
  is_popular: false;
  is_disabled: boolean;
  is_default_selected: boolean;
  is_offer: false;
  offer_identifier: string;
  offer_code: string;
  offer_type: string;
  available_on: string;
  ab_experiment?: AbExperimentRaw;
  last_purchased_text?: string;
  is_upgradable?: boolean;
  upgrade_text?: string;
  disabled_text?: string;
  price_without_proration?: number;
  ps_sub_replacement_mode?: number;
};

export type AbExperimentRaw = {
  ab_platform?: string;
  ab_exp_name?: string;
  ab_exp_variant?: string;
};

export type FlowScreenProductsResponse =
  CamelCasedPropertiesDeep<FlowScreenProductsResponseRaw>;
export type ProductDetails = CamelCasedPropertiesDeep<ProductDetailsRaw>;
export type TemplateDetails = CamelCasedPropertiesDeep<TemplateDetailsRaw>;
export type TemplateProductsDetails =
  CamelCasedPropertiesDeep<TemplateProductsDetailsRaw>;
export type Boost1DayOfferBubbleMeta =
  CamelCasedPropertiesDeep<Boost1DayOfferBubbleMetaRaw>;
export type TierHeaderList = CamelCasedPropertiesDeep<HeaderListRaw>;
export type FetchFlowProductsResponse = CamelCasedPropertiesDeep<
  FetchFlowProductsRawResponse['data']
>;
