import { fetcher, getHeaders } from '../../utils';
import { FetchProductsPayload, FetchProductsResponse } from './types';
import { transformProductData } from './utils';

const API_ORIGIN = 'https://iron-bank.schmooze.tech';
const PATH_PREFIX = '/v1/products';

const fetchAllProducts = async ({
  authToken,
  abortSignal,
}: FetchProductsPayload) => {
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

export { fetchAllProducts };
