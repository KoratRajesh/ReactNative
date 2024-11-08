import { fetcher, getHeaders } from '../../utils';
import * as Types from './types';

const BASE_URL = '/v1/customer-support';

export const getCustomerSupportFaq = async (
  payload: Types.CustomerSupportFaqPayload
) => {
  const response = await fetcher<Types.CustomerSupportFaqResponse>(
    `${BASE_URL}/faqs`,
    {
      headers: getHeaders({ authToken: payload.authToken }),
    }
  );

  return response;
};

export const searchCustomerSupportFaq = async (
  payload: Types.SearchCustomerSupportFaqPayload
) => {
  const { data } = await fetcher<Types.SearchCustomerSupportFaqResponse>(
    `${BASE_URL}/faqs/search?query=${payload.query}`
  );

  return data;
};
