import { OfferProductsRaw, ProductsRaw, PurchasableGroupTypes } from '@types';

import { CamelCasedPropertiesDeep } from 'type-fest';

export type IOfferFlow = 'EXHAUSTION' | 'INTERVENTION' | 'PREMIUM_NUDGE';
export type BaseFetchPayload = {
  authToken: string;
};

export type FetchProductsResponse = {
  success: boolean;
  data: ProductsRaw;
};
export type FetchOfferProductsResponse = {
  success: boolean;
  data: OfferProductsRaw;
};
export type AvailableItemRaw = {
  items_allocated?: {
    compliment: number;
    superlike: number;
    two_x_memes: number;
    read_receipt: number;
    candle: number;
    chocolate: number;
    crown: number;
    rose: number;
    notebook: number;
    tea: number;
    thuglife_specs: number;
    tissue_box: number;
    ai_message: number;
  };
  items_available?: {
    superlike: number;
    compliment: number;
    two_x_memes: number;
    read_receipt: number;
    candle: number;
    chocolate: number;
    crown: number;
    notebook: number;
    tea: number;
    thuglife_specs: number;
    tissue_box: number;
    ai_message: number;
    rose: number;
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
  };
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
  };
  hasPremium: boolean;
};

export type CancelSubscriptionPayload = BaseFetchPayload & {
  entitlement_id: number;
  cancel_reason: string;
};

export type BaseSuccessResponse = {
  success: boolean;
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
    [key: string]: {
      template_details: {
        template_id: string;
        label: string;
        icon_url: string;
      };
      product_details: ProductDetailsRaw[];
    }[];
  };
};

export type ProductDetailsRaw = {
  product_sku_id: string;
  base_plan_identifier: string;
  type: 'CONSUMABLE' | 'SUBSCRIPTION' | 'NON_CONSUMABLE';
  validity_type: string;
  validity_count: number;
  price_before_discount: number;
  discount_percentage: number;
  is_popular: false;
  items: { item_limit_type: string; item_limit: number; name: string }[];
  is_disabled: boolean;
  price_per_unit: number;
  price_per_unit_before_discount: number;
  is_offer: false;
  price: number;
  offer_identifier: string;
  item_desc_url: string;
  label: string;
  group_type: PurchasableGroupTypes;
};

export type ProductDetails = CamelCasedPropertiesDeep<ProductDetailsRaw>;

export type FetchFlowProductsResponse = CamelCasedPropertiesDeep<
  FetchFlowProductsRawResponse['data']
>;
