import { Platform } from 'react-native';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { getCountryCode } from '@api';
import { getDeviceKey, Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = Awaited<ReturnType<typeof getCountryCode>>;
type BaseOptions = Omit<
  UseQueryOptions<
    ApiReturnType['countryCode'],
    unknown,
    ApiReturnType['countryCode'],
    string[]
  >,
  'queryKey' | 'queryFn' | 'select'
>;

const useCountryCodeQuery = ({ onError, ...options }: BaseOptions = {}) => {
  const countryCodeQuery = useQuery({
    queryKey: QueryKeyGenerator.CountryCode(),
    queryFn: async ({ signal }) => {
      const deviceKey = await getDeviceKey();

      const data = await getCountryCode({
        deviceKey,
        abortSignal: signal,
        platformName: Platform.OS,
      });

      return data.countryCode;
    },
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch country code', { cause: error }),
      });
    },
    ...options,
  });

  return countryCodeQuery;
};

export default useCountryCodeQuery;
