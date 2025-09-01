import {
  BaseFetchPayload,
  BaseSuccessResponse,
  CancelSubscriptionPayload,
  FetchAvailableItemsResponse,
  FetchConsumedAIProductsResponse,
  FetchFlowProductsRawResponse,
  FetchOfferLimitsPayload,
  FetchOfferLimitsResponseRaw,
  // FetchOfferProductsResponse,
  FetchProductsResponse,
  PostOfferLimitsPayload,
  PostOfferLimitsResponse,
  SaveOfferInteractionPayload,
} from './types';
import { fetcher, getHeaders } from '../../utils';
import {
  transformAvailableItemsData,
  transformConsumedAIProducts,
  transformFlowProducts,
  transformOfferLimits,
  // transformOfferProducts,
  transformProductData,
} from './utils';

const API_ORIGIN = 'https://iron-bank.schmooze.tech';
const PATH_PREFIX = '/v1/products';

/**
 * Fetches all products asynchronously.
 *
 * @param {BaseFetchPayload} authToken - The authentication token.
 * @return {object} An object containing success status, platform data, free premium data, and subscription card metadata.
 */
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
    cardMeta: productsData.cardMeta,
  };
};
/**
 * Fetches offer products asynchronously.
 *
 * @param {BaseFetchPayload} payload - The payload containing the authentication token.
 * @return {Promise<{
 *   success: boolean,
 *   data: PlatformData,
 *   cardMeta: CardMeta,
 *   hasOffers: boolean
 * }>} - A promise that resolves to an object containing the success status, platform data, compliments card metadata, and supervibes card metadata.
 */
// const fetchOfferProducts = async ({ authToken }: BaseFetchPayload) => {
//   const data = await fetcher<FetchOfferProductsResponse>(
//     `${PATH_PREFIX}/offers`,
//     {
//       method: 'GET',
//       headers: getHeaders({ authToken }),
//     },
//     API_ORIGIN
//   );
//   const productsData = transformOfferProducts(data.data);
//   return {
//     success: data.success,
//     data: productsData.platformData,
//     cardMeta: productsData.cardMeta,
//     hasOffers: productsData.hasOffers,
//   };
// };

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
  const data = await fetcher<FetchFlowProductsRawResponse>(
    `${PATH_PREFIX}/screens?${queryParams}`,
    {},
    API_ORIGIN
  );
  return {
    success: data.success,
    data: transformFlowProducts(data.data),
  };
};

export {
  cancelSubscription,
  fetchAllProducts,
  fetchAvailableItems,
  fetchConsumedAIProducts,
  // fetchOfferProducts,
  getOfferTriggerLimits,
  postOfferTriggerLimits,
  saveOfferInteraction,
  fetchFlowProducts,
};
