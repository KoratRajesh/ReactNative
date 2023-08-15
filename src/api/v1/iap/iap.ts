import { fetcher, getHeaders } from '@api/utils';
import type {
  FinishTransactionResponse,
  VerifyPurchaseAppStorePayload,
  VerifyPurchaseResponse,
  VerifyPurchasePlayStorePayload,
} from './types';
import { transformAvailableItemsData } from '../products/utils';

const API_ORIGIN = 'https://iron-bank.schmooze.tech';
const PATH_PREFIX = '/v1/iap';

const verifyPurchaseAppstore = async ({
  authToken,
  payload,
  abortSignal,
}: VerifyPurchaseAppStorePayload) => {
  const data = await fetcher<VerifyPurchaseResponse>(
    `${PATH_PREFIX}/appstore/verify-purchase`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: {
      purchasedItemsDetails: transformAvailableItemsData(
        data.data.purchased_item_details
      ),
    },
  };
};

const verifyPurchasePlaystore = async ({
  authToken,
  payload,
  abortSignal,
}: VerifyPurchasePlayStorePayload) => {
  const data = await fetcher<VerifyPurchaseResponse>(
    `${PATH_PREFIX}/playstore/verify-purchase`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: {
      purchasedItemsDetails: transformAvailableItemsData(
        data.data.purchased_item_details
      ),
    },
  };
};

const finishTransaction = async ({
  authToken,
  payload,
  abortSignal,
}: VerifyPurchaseAppStorePayload) => {
  const data = await fetcher<FinishTransactionResponse>(
    `${PATH_PREFIX}/appstore/register/finish-transaction`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    },
    API_ORIGIN
  );
  return {
    success: data.success,
  };
};

export { verifyPurchaseAppstore, finishTransaction, verifyPurchasePlaystore };
