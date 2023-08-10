interface BaseAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

interface VerifyPurchaseAppStorePayload extends BaseAPIPayload {
  payload: {
    product_details: {
      product_sku_id: string;
      base_plan_identifier: string;
      product_type: string;
    };
    transaction_details: string;
    transaction_id: string;
    product_id: string;
    transaction_date: string;
  };
}

interface VerifyPurchaseAppStoreResponse {
  success: boolean;
}

export { VerifyPurchaseAppStorePayload, VerifyPurchaseAppStoreResponse };
