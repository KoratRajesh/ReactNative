import { fetcher, getHeaders } from '../../utils';
import {
  BaseFetchPayload,
  FetchAvailableItemsResponse,
  FetchProductsResponse,
} from './types';
import { transformProductData } from './utils';

const API_ORIGIN = 'https://iron-bank.schmooze.tech';
const PATH_PREFIX = '/v1/products';

const fetchAllProducts = async ({
  authToken,
  abortSignal,
}: BaseFetchPayload) => {
  const data = await fetcher<FetchProductsResponse>(
    `${PATH_PREFIX}/all`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    },
    API_ORIGIN
  );
  return {
    success: data.success,
    data: transformProductData(data.data),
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
    data: {
      compliment: data.data.compliment,
      superlike: data.data.superlike,
      twoXMemes: data.data.two_x_memes,
      premium_details: {
        validityType: data.data.premium_details.validity_type,
        subscriptionStartDate:
          data.data.premium_details.subscription_start_date,
        subscriptionEndDate: data.data.premium_details.subscription_end_date,
        availableOn: data.data.premium_details.available_on,
      },
    },
  };
};

export { fetchAllProducts, fetchAvailableItems };
