import * as Application from 'expo-application';

import Constants from 'expo-constants';
import DeviceInfo from 'react-native-device-info';
import { fetcher } from '@api/utils';
import { getHeaders } from '@api/utils';

const PATH_PREFIX = '/v1/attribution';

const sendAppsflyerInstallAttribution = async ({
  deviceKey,
  trackingData,
  phoneNumber,
  platformName,
  appsflyerId,
}: {
  deviceKey: string;
  trackingData: Record<string, unknown>;
  phoneNumber?: string;
  platformName: string;
  appsflyerId: string;
}) => {
  const osVersion = DeviceInfo.getSystemVersion();
  const ram = await DeviceInfo.getTotalMemory();
  const deviceId = DeviceInfo.getDeviceId();
  const brand = DeviceInfo.getBrand();

  const response = await fetcher(`${PATH_PREFIX}/appsflyer/app/install`, {
    method: 'POST',
    body: JSON.stringify({
      device_details: {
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
      },
      attribution_details: {
        ...trackingData,
        appsflyer_id: appsflyerId,
      },
    }),
    headers: getHeaders(),
  });
  return response;
};

const sendAdjustInstallAttribution = async ({
  deviceKey,
  trackingData,
  phoneNumber,
  platformName,
  adjustId,
}: {
  deviceKey: string;
  trackingData: Record<string, unknown>;
  phoneNumber?: string;
  platformName: string;
  adjustId: string;
}) => {
  const osVersion = DeviceInfo.getSystemVersion();
  const ram = await DeviceInfo.getTotalMemory();
  const deviceId = DeviceInfo.getDeviceId();
  const brand = DeviceInfo.getBrand();

  const response = await fetcher(`${PATH_PREFIX}/install/adjust`, {
    method: 'POST',
    body: JSON.stringify({
      device_details: {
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
      },
      attribution_details: {
        ...trackingData,
        adjust_id: adjustId,
      },
    }),
    headers: getHeaders(),
  });
  return response;
};

const sendAppsflyerAppOpenAttribution = async ({
  deviceKey,
  trackingData,
  phoneNumber,
  platformName,
  appsflyerId,
}: {
  deviceKey: string;
  trackingData: Record<string, unknown>;
  phoneNumber?: string;
  platformName: string;
  appsflyerId: string;
}) => {
  const osVersion = DeviceInfo.getSystemVersion();
  const ram = await DeviceInfo.getTotalMemory();
  const deviceId = DeviceInfo.getDeviceId();
  const brand = DeviceInfo.getBrand();

  const response = await fetcher(`${PATH_PREFIX}/appsflyer/app/open`, {
    method: 'POST',
    body: JSON.stringify({
      device_details: {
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
      },
      attribution_details: {
        ...trackingData,
        appsflyer_id: appsflyerId,
      },
    }),
    headers: getHeaders(),
  });
  return response;
};
const sendAdjustAppOpenAttribution = async ({
  trackingData,
  adjustId,
  platformName,
  deviceKey,
}: {
  trackingData: Record<string, unknown>;
  adjustId: string;
  platformName: string;
  deviceKey: string;
}) => {
  const osVersion = DeviceInfo.getSystemVersion();
  const ram = await DeviceInfo.getTotalMemory();
  const deviceId = DeviceInfo.getDeviceId();
  const brand = DeviceInfo.getBrand();
  const response = await fetcher(`${PATH_PREFIX}/adjust/app/open`, {
    method: 'POST',
    body: JSON.stringify({
      device_details: {
        device_id: deviceKey,
        platform: platformName,
        app_version:
          (Application.nativeApplicationVersion ?? '') +
          Constants.expoConfig?.extra?.otaVersion,
        os_version: osVersion,
        ram,
        model_id: deviceId,
        brand: brand,
      },
      attribution_details: {
        ...trackingData,
        adjust_id: adjustId,
      },
    }),
  });
  return response;
};
export {
  sendAppsflyerInstallAttribution,
  sendAdjustInstallAttribution,
  sendAdjustAppOpenAttribution,
  sendAppsflyerAppOpenAttribution,
};
