import { ProductsRaw } from '@types';
/**
 * {
    "success": true,
    "data": {
        "compliment": 15,
        "superlike": 5,
        "two_x_memes": 30,
        "premium_details": {
            "validity_type": "MONTHLY",
            "subscription_start_date": "Tue, 25 Jul 2023 00:00:00 GMT",
            "subscription_end_date": "Fri, 25 Aug 2023 00:00:00 GMT",
            "available_on": "GOOGLE_PLAYSTORE"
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
  compliment: number;
  superlike: number;
  two_x_memes: number;
  premium_details: {
    validity_type: string;
    subscription_start_date: string;
    subscription_end_date: string;
    available_on: string;
  };
};
export type FetchAvailableItemsResponse = {
  success: boolean;
  data: AvailableItemRaw;
};
