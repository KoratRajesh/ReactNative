import { getCountryCode, nonLoggedInFacebookEvent } from '@api';
import AnalyticsManager, {
  AdjustEventTokenEnum,
} from '@managers/AnalyticsManager';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  getDeviceKey,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { EventEnum } from '@managers/types';
import { Platform } from 'react-native';
import { Adjust, AdjustAttribution } from 'react-native-adjust';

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

      // Extract attribution directly in the query function
      const attribution = await new Promise<AdjustAttribution | undefined>(
        (resolve) => {
          Adjust.getAttribution((attr: AdjustAttribution) => {
            resolve(attr);
          });
        }
      );

      const data = await getCountryCode({
        deviceKey,
        platformName: Platform.OS,
        adjustInstallAttribution: attribution,
      });

      return {
        countryCode: data.countryCode,
        providerMeta: data.providerMeta,
        providerMethod: data.providerMethod,
        isFirstAppInstall: data.isFirstAppInstall,
        onboardingFlowInit: data.onboardingFlowInit || 'DEFAULT',
        adjustInstallAttribution: attribution,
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
