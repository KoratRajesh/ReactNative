interface BaseAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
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

interface FinishTransactionResponse {
  success: boolean;
}

interface VerifyPurchaseResponse {
  success: boolean;
  data: {
    status: 'VERIFICATION_PENDING' | 'VERIFIED' | 'INVALID';
  };
}

export {
  VerifyPurchaseAppStorePayload,
  VerifyPurchaseResponse,
  FinishTransactionResponse,
  VerifyPurchasePlayStorePayload,
};
