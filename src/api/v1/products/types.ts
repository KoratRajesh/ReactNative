import { DiscountedProductsRaw, ProductsRaw } from '@types';

export type BaseFetchPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
};

export type FetchProductsResponse = {
  success: boolean;
  data: ProductsRaw;
};
export type FetchDiscountedProductsResponse = {
  success: boolean;
  data: DiscountedProductsRaw;
};
export type AvailableItemRaw = {
  items_allocated: {
    compliment: number;
    superlike: number;
    two_x_memes: number;
    read_receipt: number;
  };
  items_available: {
    superlike: number;
    compliment: number;
    two_x_memes: number;
    read_receipt: number;
  };
  premium_details: {
    validity_type: string;
    subscription_start_date: string;
    subscription_end_date: string;
    available_on: string;
    sku_id: string;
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
  };
  itemsAvailable: {
    superlike: number;
    compliment: number;
    twoXMemes: number;
    readReceipt: number;
  };
  premiumDetails: {
    validityType: string;
    subscriptionStartDate: string;
    subscriptionEndDate: string;
    availableOn: string;
    entitlementId: number;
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

export type CancelSubscriptionResponse = {
  success: boolean;
};

export type FetchAvailableItemsResponse = {
  success: boolean;
  data: AvailableItemRaw;
};
