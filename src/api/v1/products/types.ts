import { ProductsRaw } from '@types';

export type BaseFetchPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
};

export type FetchProductsResponse = {
  success: boolean;
  data: ProductsRaw;
};
export type AvailableItemRaw = {
  items_allocated: {
    compliment: number;
    superlike: number;
    two_x_memes: number;
  };
  items_available: {
    superlike: number;
    compliment: number;
    two_x_memes: number;
  };
  premium_details: {
    validity_type: string;
    subscription_start_date: string;
    subscription_end_date: string;
    available_on: string;
    sku_id: string;
  };
};

export type AvailableItems = {
  itemsAllocated: {
    compliment: number;
    superlike: number;
    twoXMemes: number;
  };
  itemsAvailable: {
    superlike: number;
    compliment: number;
    twoXMemes: number;
  };
  premiumDetails: {
    validityType: string;
    subscriptionStartDate: string;
    subscriptionEndDate: string;
    availableOn: string;
  };
  hasPremium: boolean;
};

export type FetchAvailableItemsResponse = {
  success: boolean;
  data: AvailableItemRaw;
};
