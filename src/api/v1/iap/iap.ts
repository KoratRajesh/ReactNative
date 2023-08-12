import { fetcher, getHeaders } from '@api/utils';
import type {
  FinishTransactionResponse,
  VerifyPurchaseAppStorePayload,
  VerifyPurchaseResponse,
  VerifyPurchasePlayStorePayload,
} from './types';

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
    data: data.data,
  };
};

const verifyPurchasePlaystore = async ({
  authToken,
  payload,
  abortSignal,
}: VerifyPurchasePlayStorePayload) => {
  const data = await fetcher<FinishTransactionResponse>(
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
  };
};

const finishTransaction = async ({
  authToken,
  payload,
  abortSignal,
}: VerifyPurchaseAppStorePayload) => {
  const data = await fetcher<FinishTransactionResponse>(
    `${PATH_PREFIX}/register/finish-transaction`,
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
