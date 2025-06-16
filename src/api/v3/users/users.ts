import { fetcher, getHeaders } from '../../utils';
import * as ApiTypes from './types';
import { transformLocationData } from './utils';
const PATH_PREFIX = '/v3/users';

/**
 * Posts location data to the server.
 *
 * @param {ApiTypes.UserLocationApiPayload} authToken - The authentication token
 * @return {ApiTypes.UserLocationApiResponse} The response containing location data
 */
let lastCallTime = 0;
let lastPayload: string | null = null;
const DEBOUNCE_TIME = 1000;
export const postLocationData = async ({
  authToken,
  payload,
}: ApiTypes.UserLocationApiPayload) => {
  if (!authToken) {
    throw new Error('Unauthorized');
  }
  const body = JSON.stringify(payload);
  const currentPayload = body + authToken;
  const now = Date.now();
  if (lastPayload === currentPayload && now - lastCallTime < DEBOUNCE_TIME) {
    return { error: 'Duplicate call' };
  }
  lastCallTime = now;
  lastPayload = currentPayload;
  const { data } = await fetcher<ApiTypes.UserLocationApiResponse>(
    `${PATH_PREFIX}/profiles/me/location?onboarding=${payload.is_onboarding}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: body,
    }
  );
  return transformLocationData(data);
};

/**
 * Posts the match location for the user.
 *
 * @param {ApiTypes.UserMatchLocationApiPayload} authToken - The authentication token
 * @param {ApiTypes.UserMatchLocationApiPayload} payload - The payload containing the location lat and long
 * @return {Promise<ApiTypes.CommonSuccessResponse>} The response data
 */
export const postMatchLocation = async ({
  authToken,
  payload,
}: ApiTypes.UserMatchLocationApiPayload) => {
  const data = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/profiles/me/match-location`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
    }
  );
  return data;
};
