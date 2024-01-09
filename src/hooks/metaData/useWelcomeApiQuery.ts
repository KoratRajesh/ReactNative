import { Platform } from 'react-native';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { getCountryCode } from '@api';
import { getDeviceKey, Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = Awaited<ReturnType<typeof getCountryCode>>;
type BaseOptions = Omit<
  UseQueryOptions<ApiReturnType, unknown, ApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useWelcomeApiQuery = ({ onError, ...options }: BaseOptions = {}) => {
  const countryCodeQuery = useQuery({
    queryKey: QueryKeyGenerator.CountryCode(),
    queryFn: async ({ signal }) => {
      const { deviceKey } = await getDeviceKey();

      const data = await getCountryCode({
        deviceKey,
        abortSignal: signal,
        platformName: Platform.OS,
      });

      return {
        countryCode: data.countryCode,
        providerMeta: data.providerMeta,
        providerMethod: data.providerMethod,
      };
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
    cacheTime: Infinity,
    staleTime: Infinity,
    ...options,
  });

  return countryCodeQuery;
};

export default useWelcomeApiQuery;
