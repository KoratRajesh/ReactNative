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
export const postLocationData = async ({
  authToken,
  payload,
}: ApiTypes.UserLocationApiPayload) => {
  const { data } = await fetcher<ApiTypes.UserLocationApiResponse>(
    `${PATH_PREFIX}/profiles/me/location?onboarding=${payload.is_onboarding}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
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
