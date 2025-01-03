import * as Application from 'expo-application';

import type {
  GetCountryCodePayload,
  GetCountryCodeRawPayload,
  GetCountryCodeRawResponse,
} from './types';
import { fetcher, getHeaders } from '../../../utils';

import Constants from 'expo-constants';
import DeviceInfo from 'react-native-device-info';

const PATH_PREFIX = `/v2/users/welcome`;

const getCountryCode = async ({
  deviceKey,
  platformName,
  appsflyerId,
  phoneNumber,
  trackingData,
}: GetCountryCodePayload) => {
  const osVersion = DeviceInfo.getSystemVersion();
  const ram = await DeviceInfo.getTotalMemory();
  const deviceId = DeviceInfo.getDeviceId();
  const brand = DeviceInfo.getBrand();
  const rawPayload: GetCountryCodeRawPayload = {
    device_key: deviceKey,
    tracking_data: trackingData,
    phone_number: phoneNumber,
    platform: platformName,
    app_version:
      (Application.nativeApplicationVersion ?? '') +
      Constants.expoConfig?.extra?.otaVersion,
    appsflyer_id: appsflyerId,
    os_version: osVersion,
    ram,
    model_id: deviceId,
    brand: brand,
  };

  const { data, success } = await fetcher<GetCountryCodeRawResponse>(
    `${PATH_PREFIX}`,
    {
      method: 'POST',
      body: JSON.stringify(rawPayload),
      headers: getHeaders(),
    }
  );

  if (!success) {
    throw new Error('Failed to fetch country code.');
  }

  return {
    countryCode: data.country_code,
    providerMeta: data.provider_meta,
    providerMethod: data.provider_method,
  };
};

const adjustAttribution = async ({
  deviceKey,
  platformName,
  appsflyerId,
  phoneNumber,
  trackingData,
}: GetCountryCodePayload) => {
  const osVersion = DeviceInfo.getSystemVersion();
  const ram = await DeviceInfo.getTotalMemory();
  const deviceId = DeviceInfo.getDeviceId();
  const brand = DeviceInfo.getBrand();
  const rawPayload: GetCountryCodeRawPayload = {
    device_key: deviceKey,
    tracking_data: trackingData,
    phone_number: phoneNumber,
    platform: platformName,
    app_version:
      (Application.nativeApplicationVersion ?? '') +
      Constants.expoConfig?.extra?.otaVersion,
    appsflyer_id: appsflyerId,
    os_version: osVersion,
    ram,
    model_id: deviceId,
    brand: brand,
  };

  const { data, success } = await fetcher<GetCountryCodeRawResponse>(
    `${PATH_PREFIX}/adjust`,
    {
      method: 'POST',
      body: JSON.stringify(rawPayload),
      headers: getHeaders(),
    }
  );

  if (!success) {
    throw new Error('Failed to fetch country code.');
  }

  return {
    countryCode: data.country_code,
    providerMeta: data.provider_meta,
    providerMethod: data.provider_method,
  };
};

const onAppOpenAttribution = async ({
  deviceKey,
  platformName,
  phoneNumber,
  trackingData,
  userId,
  appsflyerId,
}: GetCountryCodePayload) => {
  const rawPayload: GetCountryCodeRawPayload = {
    device_key: deviceKey,
    tracking_data: trackingData,
    phone_number: phoneNumber,
    platform: platformName,
    app_version:
      (Application.nativeApplicationVersion ?? '') +
      Constants.expoConfig?.extra?.otaVersion,
    user_id: userId,
    appsflyer_id: appsflyerId,
  };
  const { success } = await fetcher<{ success: boolean }>(
    `/v2/users/attribution/app-open`,
    {
      method: 'POST',
      body: JSON.stringify(rawPayload),
      headers: getHeaders(),
    }
  );

  if (!success) {
    throw new Error('Failed to fetch country code.');
  }

  return success;
};

export { getCountryCode, onAppOpenAttribution, adjustAttribution };
