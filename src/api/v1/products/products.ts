import { fetcher, getHeaders } from '../../utils';
import {
  BaseFetchPayload,
  CancelSubscriptionPayload,
  CancelSubscriptionResponse,
  FetchAvailableItemsResponse,
  FetchDiscountedProductsResponse,
  FetchProductsResponse,
} from './types';
import {
  transformAvailableItemsData,
  transformProductData,
  transformDiscountedProducts,
} from './utils';

const API_ORIGIN = 'https://iron-bank.schmooze.tech';
const PATH_PREFIX = '/v1/products';

const fetchAllProducts = async ({ authToken }: BaseFetchPayload) => {
  const data = await fetcher<FetchProductsResponse>(
    `${PATH_PREFIX}/all`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  const productsData = transformProductData(data.data);
  return {
    success: data.success,
    data: productsData.platformData,
    freePremiumData: productsData.freePremiumData,
    subscriptionCardMeta: productsData.subscriptionCardMeta,
  };
};
const fetchDiscountedProducts = async ({ authToken }: BaseFetchPayload) => {
  const data = await fetcher<FetchDiscountedProductsResponse>(
    `${PATH_PREFIX}/discounts`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  const productsData = transformDiscountedProducts(data.data);
  return {
    success: data.success,
    data: productsData.platformData,
    complimentsCardMeta: productsData.complimentsCardMeta,
    supervibesCardMeta: productsData.supervibesCardMeta,
  };
};

const fetchAvailableItems = async ({
  authToken,
  abortSignal,
}: BaseFetchPayload) => {
  const data = await fetcher<FetchAvailableItemsResponse>(
    `${PATH_PREFIX}/purchased/items/available`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: transformAvailableItemsData(data.data),
  };
};

const cancelSubscription = async ({
  authToken,
  abortSignal,
  cancel_reason,
  entitlement_id,
}: CancelSubscriptionPayload) => {
  const data = await fetcher<CancelSubscriptionResponse>(
    `${PATH_PREFIX}/purchased/subscriptions/cancel/${entitlement_id}`,
    {
      method: 'POST',
      body: JSON.stringify({ cancel_reason }),
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    },
    API_ORIGIN
  );
  return {
    success: data.success,
  };
};

export {
  fetchAllProducts,
  fetchAvailableItems,
  cancelSubscription,
  fetchDiscountedProducts,
};
