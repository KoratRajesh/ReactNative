import { MakePurchaseResult } from 'react-native-purchases';

interface BaseAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}
interface PurchasedItemDetailsRaw {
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
    entitlement_id: number;
    auto_renew_enabled: boolean;
    renewal_date: string;
  };
}
export interface PurchaseMadePayload extends MakePurchaseResult {
  appliedOfferId?: string;
}
export interface VerifyPurchaseResponse {
  success: boolean;
  data: {
    status: 'PENDING' | 'VERIFIED' | 'INVALID' | 'CANCELLED';
    purchased_item_details: PurchasedItemDetailsRaw;
    text: string;
  };
}
export interface VerifyPurchaseRevenueCatPayload extends BaseAPIPayload {
  payload: PurchaseMadePayload;
}
