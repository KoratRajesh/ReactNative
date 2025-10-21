import * as ApiTypes from './types';

import { fetcher, getHeaders } from '../../utils';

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
  const sanitizedPayload = {
    location_lat: payload.location_lat,
    location_lon: payload.location_lon,
    is_onboarding: payload.is_onboarding,
    ...(payload.onboarding_status !== undefined && {
      onboarding_status: payload.onboarding_status,
    }),
    is_location_mocked: payload.is_location_mocked,
  };
  const body = JSON.stringify(sanitizedPayload);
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
