import { ProductsRaw } from '@types';
/**
 {
  "success": true,
  "data": {
    "items_allocated": {
      "superlike": 5,
      "compliment": 5,
      "two_x_memes": 30
    },
    "items_available": {
      "superlike": 5,
      "compliment": 5,
      "two_x_memes": 30
    },
    "premium_details": {
      "validity_type": "MONTHLY",
      "subscription_start_date": "Thu, 10 Aug 2023 00:00:00 GMT",
      "subscription_end_date": "Sat, 12 Aug 2023 00:00:00 GMT",
      "available_on": "APPLE_APPSTORE"
    }
  }
}
 */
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
