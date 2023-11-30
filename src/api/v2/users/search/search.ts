import fetcher from '../../../utils/fetcher';
import { getHeaders } from '../../../utils';
import type {
  SearchLanguagesPayload,
  SearchLanguagesResponse,
  SearchHometownPayload,
  SearchHometownResponse,
} from './types';

const PATH_PREFIX = '/v2/users/search';

/**
 * Searches for languages based on the provided query.
 * @param authToken - The authentication token.
 * @param query - The search query.
 * @param limit - The maximum number of results to return.
 * @returns A promise that resolves to the search results.
 */
export const searchLanguages = async ({
  authToken,
  query,
  limit,
}: SearchLanguagesPayload) => {
  const { data } = await fetcher<SearchLanguagesResponse>(
    `${PATH_PREFIX}/languages?query=${query}&limit=${limit}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    }
  );
  return data.languages;
};

/**
 * Searches for cities based on the provided query.
 * @param authToken - The authentication token.
 * @param query - The search query.
 * @param limit - The maximum number of results to return.
 * @returns A promise that resolves to the search results.
 */
export const searchHometown = async ({
  authToken,
  query,
  limit,
}: SearchHometownPayload) => {
  const { data } = await fetcher<SearchHometownResponse>(
    `${PATH_PREFIX}/hometowns?query=${query}&limit=${limit}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    }
  );
  return data.hometowns;
};
