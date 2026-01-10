import * as Application from 'expo-application';

import { fetcher, getHeaders } from '../../../utils';
import type {
  GetCountryCodePayload,
  GetCountryCodeRawPayload,
  GetCountryCodeRawResponse,
} from './types';

import Constants from 'expo-constants';
import DeviceInfo from 'react-native-device-info';

const PATH_PREFIX = `/v3/users/welcome`;

const getCountryCode = async ({
  deviceKey,
  platformName,
  phoneNumber,
  adjustInstallAttribution,
}: GetCountryCodePayload) => {
  const osVersion = DeviceInfo.getSystemVersion();
  const ram = await DeviceInfo.getTotalMemory();
  const deviceId = DeviceInfo.getDeviceId();
  const brand = DeviceInfo.getBrand();
  const rawPayload: GetCountryCodeRawPayload = {
    device_id: deviceKey,

    phone_number: phoneNumber,
    platform: platformName,
    app_version:
      (Application.nativeApplicationVersion ?? '') +
      Constants.expoConfig?.extra?.otaVersion,

    os_version: osVersion,
    ram,
    model_id: deviceId,
    brand: brand,
  };

  const { data, success } = await fetcher<GetCountryCodeRawResponse>(
    `${PATH_PREFIX}`,
    {
      method: 'POST',
      body: JSON.stringify({
        device_details: rawPayload,
        adjust_install_attribution: adjustInstallAttribution,
      }),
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
    isFirstAppInstall: data.is_first_app_install,
    onboardingFlowInit: data.onboarding_flow_init,
  };
};

export { getCountryCode };
