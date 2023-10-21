import * as Application from 'expo-application';

import { fetcher, getHeaders } from '../../../utils';

import type {
  GetCountryCodePayload,
  GetCountryCodeRawPayload,
  GetCountryCodeRawResponse,
} from './types';

const PATH_PREFIX = `/v2/users/welcome`;

const getCountryCode = async ({
  abortSignal,
  deviceKey,
  platformName,
  phoneNumber,
  trackingData,
}: GetCountryCodePayload) => {
  const rawPayload: GetCountryCodeRawPayload = {
    device_key: deviceKey,
    tracking_data: trackingData,
    phone_number: phoneNumber,
    platform: platformName,
    app_version: Application.nativeApplicationVersion ?? 'VERSION_UNAVAILABLE',
  };

  const { data, success } = await fetcher<GetCountryCodeRawResponse>(
    `${PATH_PREFIX}`,
    {
      method: 'POST',
      body: JSON.stringify(rawPayload),
      headers: getHeaders(),
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error('Failed to fetch country code.');
  }

  return { countryCode: data.country_code };
};

export { getCountryCode };
