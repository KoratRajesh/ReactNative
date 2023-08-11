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

interface VerifyPurchaseAppStoreResponse {
  success: boolean;
  data: {
    status: 'VERIFICATION_PENDING' | 'VERIFIED' | 'INVALID';
  };
}

export {
  VerifyPurchaseAppStorePayload,
  VerifyPurchaseAppStoreResponse,
  FinishTransactionResponse,
};
