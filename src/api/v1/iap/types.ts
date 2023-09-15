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

interface VerifyPurchaseResponse {
  success: boolean;
  data: {
    status: 'PENDING' | 'VERIFIED' | 'INVALID' | 'CANCELLED';
    purchased_item_details: PurchasedItemDetailsRaw;
    text: string;
  };
}

export {
  VerifyPurchaseAppStorePayload,
  VerifyPurchaseResponse,
  FinishTransactionResponse,
  VerifyPurchasePlayStorePayload,
  VerifyPendingPurchasePayload,
  VerifyPendingPurchasesAndroidPayload,
  VerifyPendingPurchaseResponse,
};
