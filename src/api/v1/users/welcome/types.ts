import type { PlatformOSType } from 'react-native';

export type GetCountryCodePayload = {
  abortSignal?: AbortSignal;
  deviceKey: string;
  phoneNumber?: string;
  platformName: PlatformOSType;
};

export type GetCountryCodeRawPayload = {
  device_key: string;
  phone_no?: string;
  platform: string;
};

export type GetCountryCodeRawResponse = {
  success: boolean;
  data: { country_code: string };
};
