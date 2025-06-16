import AnalyticsManager, {
  AdjustEventTokenEnum,
} from '@managers/AnalyticsManager';
import {
  Logger,
  QueryKeyGenerator,
  getDeviceKey,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { getCountryCode, nonLoggedInFacebookEvent } from '@api';

import { EventEnum } from '@managers/types';
import { Platform } from 'react-native';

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
        isFirstAppInstall: data.isFirstAppInstall,
      };
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onSuccess: (data) => {
      if (data.isFirstAppInstall) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.AppOpen,
          eventName: 'First Time Install',
        });
        AnalyticsManager.sendAppEventToAdjust(
          AdjustEventTokenEnum.FirstTimeInstall
        );
        AnalyticsManager.registerAdsEvent('first_time_install');
        nonLoggedInFacebookEvent({
          eventName: 'First Time Install',
        });
      }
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
