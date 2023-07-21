import type { PlatformOSType } from 'react-native';

export type GetCountryCodePayload = {
  abortSignal?: AbortSignal;
  deviceKey: string;
  phoneNumber?: string;
  platformName: PlatformOSType;
  trackingData?: Record<string, unknown>;
};

export type GetCountryCodeRawPayload = {
  device_key: string;
  phone_number?: string;
  platform: string;
  tracking_data?: Record<string, unknown>;
  app_version: string;
};

export type GetCountryCodeRawResponse = {
  success: boolean;
  data: { country_code: string };
};
