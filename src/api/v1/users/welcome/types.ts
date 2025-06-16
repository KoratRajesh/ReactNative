import type { PlatformOSType } from 'react-native';

export type GetCountryCodePayload = {
  abortSignal?: AbortSignal;
  deviceKey: string;
  phoneNumber?: string;
  platformName: PlatformOSType;
  trackingData?: Record<string, unknown>;
  userId?: number;
  appsflyerId?: string;
};

export type GetCountryCodeRawPayload = {
  device_id: string;
  phone_number?: string;
  platform: string;
  tracking_data?: Record<string, unknown>;
  app_version: string;
  user_id?: number;
  appsflyer_id?: string;
  os_version?: string;
  ram?: number;
  model_id?: string;
  brand?: string;
};

export type GetCountryCodeRawResponse = {
  success: boolean;
  data: {
    country_code: string;
    provider_meta?: string;
    provider_method?: string;
    is_first_app_install?: boolean;
  };
};
