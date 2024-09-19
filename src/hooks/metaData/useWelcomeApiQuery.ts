import {
  Logger,
  QueryKeyGenerator,
  getDeviceKey,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { Platform } from 'react-native';
import { getCountryCode } from '@api';

type ApiReturnType = Awaited<ReturnType<typeof getCountryCode>>;
type BaseOptions = Omit<
  UseQueryOptions<ApiReturnType, unknown, ApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useWelcomeApiQuery = ({ onError, ...options }: BaseOptions = {}) => {
  const countryCodeQuery = useQuery({
    queryKey: QueryKeyGenerator.CountryCode(),
    queryFn: async () => {
      const { deviceKey } = await getDeviceKey();

      const data = await getCountryCode({
        deviceKey,
        platformName: Platform.OS,
      });

      return {
        countryCode: data.countryCode,
        providerMeta: data.providerMeta,
        providerMethod: data.providerMethod,
      };
    },
    retry: (count: number, error: Error) => {
      console.log('count', count);
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch country code'),
      });
    },
    cacheTime: Infinity,
    staleTime: Infinity,
    ...options,
  });

  return countryCodeQuery;
};

export default useWelcomeApiQuery;
