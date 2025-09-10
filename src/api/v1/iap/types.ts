import { CamelCasedPropertiesDeep } from 'type-fest';
import { BaseSuccessResponse } from '../products/types';

interface BaseAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

interface PurchasedItemDetailsRaw {
  items_allocated: {
    compliment: number;
    superlike: number;
    two_x_memes: number;
    shortcut_profile: number;
  };
  items_available: {
    superlike: number;
    compliment: number;
    two_x_memes: number;
    shortcut_profile: number;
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
    items?: { item_limit_type: string; item_limit: number; name: string }[];
  };
}

interface ProductDetails {
  product_sku_id: string;
  base_plan_identifier: string;
  product_type: string;
}

interface VerifyPurchasePlayStorePayload extends BaseAPIPayload {
  payload: {
    product_details: ProductDetails;
    order_details: {
      order_id: string | undefined;
      purchase_token: string | undefined;
      purchase_time: number;
    };
    purchased_from?: string;
  };
}

interface VerifyPurchaseAppStorePayload extends BaseAPIPayload {
  payload: {
    product_details: ProductDetails;
    transaction_details: {
      transaction_id: string | undefined;
      product_id: string;
      transaction_date: number;
    };
    purchased_from?: string;
  };
}
interface VerifyPendingPurchasePayload extends BaseAPIPayload {
  payload: {
    transaction_details: {
      transaction_id: string | undefined;
      product_id: string;
      transaction_date: number;
    }[];
  };
}

interface VerifyPendingPurchasesAndroidPayload extends BaseAPIPayload {
  pending_purchases: {
    product_sku_id: string;
    order_id: string;
    purchase_token: string;
    purchase_time: number;
  }[];
}

interface FinishTransactionResponse {
  success: boolean;
}

interface VerifyPendingPurchaseResponse {
  success: boolean;
  data: {
    result: Record<string, string>[];
    purchased_item_details: PurchasedItemDetailsRaw;
  };
}

type OfferSignatureRaw = {
  signature: string;
  nonce: string;
  timestamp: number;
  key_id: string;
};

interface VerifyPurchaseResponse {
  success: boolean;
  data: {
    status: 'PENDING' | 'VERIFIED' | 'INVALID' | 'CANCELLED';
    purchased_item_details: PurchasedItemDetailsRaw;
    text: string;
  };
}

interface OfferSignatureResponseRaw extends BaseSuccessResponse {
  data: {
    signature_details: Record<string, OfferSignatureRaw>;
  };
}

type OfferSignaturePayload = BaseAPIPayload & {
  offer_details: OfferDetail[];
};

type OfferDetail = {
  app_account_token: string;
  offer_identifier: string;
  product_sku_id: string;
};
type OfferSignatureResponse =
  CamelCasedPropertiesDeep<OfferSignatureResponseRaw>;

type OfferSignature = CamelCasedPropertiesDeep<OfferSignatureRaw>;

export {
  FinishTransactionResponse,
  OfferSignature,
  OfferSignaturePayload,
  OfferSignatureResponse,
  OfferSignatureResponseRaw,
  VerifyPendingPurchasePayload,
  VerifyPendingPurchaseResponse,
  VerifyPendingPurchasesAndroidPayload,
  VerifyPurchaseAppStorePayload,
  VerifyPurchasePlayStorePayload,
  VerifyPurchaseResponse,
};
