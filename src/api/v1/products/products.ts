import * as DeviceInfo from 'react-native-device-info';

import {
  BaseFetchPayload,
  BaseSuccessResponse,
  CancelSubscriptionPayload,
  DropoffTiggerPayload,
  FetchAvailableItemsResponse,
  FetchConsumedAIProductsResponse,
  FetchFlowProductsRawResponse,
  FetchOfferLimitsPayload,
  FetchOfferLimitsResponseRaw,
  FetchOneDayOfferResponse,
  PostOfferLimitsPayload,
  PostOfferLimitsResponse,
  PostPurchaseDropOffPayload,
  PostPurchaseDropOffResponse,
  PostResetRenewalOfferPayload,
  SaveOfferInteractionPayload,
} from './types';
import { fetcher, getHeaders } from '../../utils';
import {
  transformAvailableItemsData,
  transformConsumedAIProducts,
  transformFlowProducts,
  transformOfferLimits,
} from './utils';

import { BaseResponse } from '../auth/types';

const API_ORIGIN = 'https://iron-bank.schmooze.tech';
const PATH_PREFIX = '/v1/products';

/**
 * Fetches available items asynchronously.
 *
 * @param {BaseFetchPayload} authToken - The authentication token.
 * @return {{ success: boolean, data: AvailableItemRaw }} - An object containing the success status and available item data.
 */
const fetchAvailableItems = async ({ authToken }: BaseFetchPayload) => {
  const data = await fetcher<FetchAvailableItemsResponse>(
    `${PATH_PREFIX}/purchased/items/available`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: transformAvailableItemsData(data.data),
  };
};

/**
 * Fetches consumption of ai products asynchronously.
 *
 * @param {BaseFetchPayload} authToken - The authentication token.
 * @return {{ success: boolean, data: AvailableItemRaw }} - An object containing the success status and available item data.
 */
const fetchConsumedAIProducts = async ({ authToken }: BaseFetchPayload) => {
  const { data } = await fetcher<FetchConsumedAIProductsResponse>(
    `${PATH_PREFIX}/consumption/ai-gifts`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    data: {
      rant: transformConsumedAIProducts(data.rant),
      roast: transformConsumedAIProducts(data.roast),
      cupid: transformConsumedAIProducts(data.cupid),
      sexualWellness: transformConsumedAIProducts(data.sexual_wellness ?? []),
    },
  };
};

/**
 * Cancels a subscription asynchronously.
 *
 * @param {CancelSubscriptionPayload} authToken - The authentication token.
 * @param {string} cancel_reason - The reason for canceling.
 * @param {string} entitlement_id - The ID of the entitlement.
 * @return {object} An object containing the success status of the cancellation.
 */
const cancelSubscription = async ({
  authToken,
  cancel_reason,
  entitlement_id,
}: CancelSubscriptionPayload) => {
  const data = await fetcher<BaseSuccessResponse>(
    `${PATH_PREFIX}/purchased/subscriptions/cancel/${entitlement_id}`,
    {
      method: 'POST',
      body: JSON.stringify({ cancel_reason }),
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    success: data.success,
  };
};

/**
 * Saves an offer interaction by making a POST request to the server.
 *
 * @param {SaveOfferInteractionPayload} payload - The payload containing the necessary information for the offer interaction.
 * @param {string} payload.action - The action performed during the offer interaction.
 * @param {string} payload.flow - The flow of the offer interaction.
 * @param {object} payload.product_details - The details of the product involved in the offer interaction.
 * @param {string} payload.authToken - The authentication token for the user.
 * @return {Promise<{success: boolean}>} - A promise that resolves to an object indicating the success status of the offer interaction.
 */
const saveOfferInteraction = async ({
  payload,
  authToken,
}: SaveOfferInteractionPayload) => {
  const data = await fetcher<BaseSuccessResponse>(
    `${PATH_PREFIX}/offers/interact`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    success: data.success,
  };
};

/**
 * Retrieves the offer trigger limits.
 *
 * @param {FetchOfferLimitsPayload} options - The options for fetching offer limits.
 * @param {string} options.authToken - The authentication token.
 * @returns {Promise<{ success: boolean }>} - A promise that resolves to an object with a `success` property indicating the success status.
 */
const getOfferTriggerLimits = async ({
  authToken,
}: FetchOfferLimitsPayload) => {
  const data = await fetcher<FetchOfferLimitsResponseRaw>(
    `${PATH_PREFIX}/offers/trigger-limit`,
    {
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: transformOfferLimits(data.data),
  };
};

/**
 * Sends a POST request to trigger offer limits.
 *
 * @param authToken - The authentication token.
 * @param offer_group_name - The name of the offer group.
 * @returns A promise that resolves to an object with a `success` property indicating the success status.
 */
const postOfferTriggerLimits = async ({
  authToken,
  offer_group_name,
}: PostOfferLimitsPayload) => {
  const data = await fetcher<PostOfferLimitsResponse>(
    `${PATH_PREFIX}/offers/trigger-limit`,
    {
      method: 'POST',
      body: JSON.stringify({ offer_group_name }),
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    success: data.success,
  };
};

const fetchFlowProducts = async ({ flowNames }: { flowNames: string[] }) => {
  const queryParams = flowNames.map((f) => `flow_name=${f}`).join('&');
  const totalMemory = await DeviceInfo.getTotalMemory();
  const brandName = DeviceInfo.getBrand();
  const data = await fetcher<FetchFlowProductsRawResponse>(
    `${PATH_PREFIX}/screens?${queryParams}`,
    {
      headers: {
        'device-ram': totalMemory,
        'device-brand': brandName,
      },
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: transformFlowProducts(data.data),
  };
};

const postpurchaseDropOff = async ({
  authToken,
  payload,
}: PostPurchaseDropOffPayload) => {
  const data = await fetcher<PostPurchaseDropOffResponse>(
    `${PATH_PREFIX}/track/purchase-drop-off`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    success: data.success,
  };
};

const postResetRenewalOffer = async ({
  authToken,
  validity_type,
}: PostResetRenewalOfferPayload) => {
  const payload = {
    other_meta: { validity_type },
  };
  const data = await fetcher<BaseSuccessResponse>(
    `${PATH_PREFIX}/offers/reset-renewal-offer`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return {
    success: data.success,
  };
};

const getBoostOfferOneDay = async ({ authToken }: { authToken: string }) => {
  const data = await fetcher<FetchOneDayOfferResponse>(
    `${PATH_PREFIX}/offers/boost-one-day`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return transformFlowProducts(data.data);
};

const getPurchaseDropOffTrigger = async ({
  authToken,
  product_name,
}: DropoffTiggerPayload) => {
  const data = await fetcher<BaseResponse>(
    `${PATH_PREFIX}/purchase-drop-off/trigger/${product_name}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return data;
};

const getPurchaseDropOffD10 = async ({
  authToken,
  product_name,
}: DropoffTiggerPayload) => {
  const data = await fetcher<BaseResponse>(
    `${PATH_PREFIX}/offers/d10-drop-off/${product_name}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    },
    API_ORIGIN
  );
  return data;
};

export {
  getBoostOfferOneDay,
  cancelSubscription,
  fetchAvailableItems,
  fetchConsumedAIProducts,
  getOfferTriggerLimits,
  postOfferTriggerLimits,
  saveOfferInteraction,
  fetchFlowProducts,
  postpurchaseDropOff,
  postResetRenewalOffer,
  getPurchaseDropOffTrigger,
  getPurchaseDropOffD10,
};
