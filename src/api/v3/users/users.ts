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
    `${PATH_PREFIX}/profiles/me/location`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
    }
  );
  return transformLocationData(data);
};
