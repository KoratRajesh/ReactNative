export type FetchCountryCodesPayload = {
  abortSignal?: AbortSignal;
  deviceKey: string;
  phoneNumber?: string;
  platform: string;
};

export type FetchCountryCodesRawPayload = {
  device_key: string;
  phone_no?: string;
  platform: string;
};

export type FetchCountryCodesResponse = {
  success: boolean;
  data: {
    country_code: string;
  };
};

export type FetchCountryCodesResult = {
  success: boolean;
  countryCode: string;
};
