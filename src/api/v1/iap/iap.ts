import type {
  FinishTransactionResponse,
  OfferSignaturePayload,
  OfferSignatureResponseRaw,
  VerifyPendingPurchasePayload,
  VerifyPendingPurchaseResponse,
  VerifyPendingPurchasesAndroidPayload,
  VerifyPurchaseAppStorePayload,
  VerifyPurchasePlayStorePayload,
  VerifyPurchaseResponse,
} from './types';
import { fetcher, getHeaders } from '@api/utils';

import { transformAvailableItemsData } from '../products/utils';
import { transformOfferDetails } from './utils';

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
    status: data.data.status,
    text: data.data.text,
    purchasedItemsDetails: transformAvailableItemsData(
      data.data.purchased_item_details
    ),
  };
};

const verifyPurchasePlaystore = async ({
  authToken,
  payload,
  abortSignal,
}: VerifyPurchasePlayStorePayload) => {
  // return promise that rejects with error
  try {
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
      status: data.data.status,
      text: data.data.text,
      purchasedItemsDetails: transformAvailableItemsData(
        data.data.purchased_item_details
      ),
    };
  } catch (error) {
    throw new Error('RACE_CONDITION');
  }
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

const verifyPendingPurchases = async ({
  authToken,
  payload,
  abortSignal,
}: VerifyPendingPurchasePayload) => {
  const data = await fetcher<VerifyPendingPurchaseResponse>(
    `${PATH_PREFIX}/appstore/verify-pending-purchases`,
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
      ...data.data,
      purchasedItemsDetails: transformAvailableItemsData(
        data.data.purchased_item_details
      ),
    },
  };
};

const verifyPendingPurchasesAndroid = async ({
  authToken,
  pending_purchases,
  abortSignal,
}: VerifyPendingPurchasesAndroidPayload) => {
  const data = await fetcher<VerifyPendingPurchaseResponse>(
    `${PATH_PREFIX}/playstore/verify-pending-purchases`,
    {
      method: 'POST',
      body: JSON.stringify({ pending_purchases }),
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: {
      ...data.data,
      purchasedItemsDetails: transformAvailableItemsData(
        data.data.purchased_item_details
      ),
    },
  };
};

const fetchOfferSignatures = async ({
  authToken,
  offer_details,
}: OfferSignaturePayload) => {
  const data = await fetcher<OfferSignatureResponseRaw>(
    `${PATH_PREFIX}/appstore/offers/signature`,
    {
      method: 'POST',
      body: JSON.stringify({ offer_details }),
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: transformOfferDetails(data),
  };
};

export {
  verifyPurchaseAppstore,
  finishTransaction,
  verifyPurchasePlaystore,
  verifyPendingPurchasesAndroid,
  verifyPendingPurchases,
  fetchOfferSignatures,
};
