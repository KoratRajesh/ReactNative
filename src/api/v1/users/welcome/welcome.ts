import { fetcher } from '@api/utils';
import {
  FetchCountryCodesPayload,
  FetchCountryCodesResult,
  FetchCountryCodesRawPayload,
  FetchCountryCodesResponse,
} from './types';

const PATH_PREFIX = `/v1/users/welcome`;

const fetchCountryCodes = async ({
  ...payload
}: FetchCountryCodesPayload): Promise<FetchCountryCodesResult> => {
  const rawPayload: FetchCountryCodesRawPayload = {
    device_key: payload.deviceKey,
    phone_no: payload.phoneNumber,
    platform: payload.platform,
  };

  const response = await fetcher<FetchCountryCodesResponse>(`${PATH_PREFIX}`, {
    method: 'POST',
    body: JSON.stringify(rawPayload),
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const { success, data } = await response;

  if (!success || !data) {
    throw new Error('Failed to fetch country codes');
  }

  return {
    success,
    countryCode: data.country_code,
  };
};

export { fetchCountryCodes };
