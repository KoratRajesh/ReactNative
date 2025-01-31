import {
  Logger,
  getDeviceKey,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { Platform } from 'react-native';
import { sendAppsflyerInstallAttribution } from '@api';

type MemeShareApi = typeof sendAppsflyerInstallAttribution;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends ApiParams {
  phoneNumber?: string;
  trackingData: Record<string, unknown>;
  appsflyerId: string;
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useAppsflyerInstallAttributionMutation = ({
  onSuccess,
  onError,
  ...options
}: Options) => {
  const mutation = useMutation({
    mutationFn: async ({ trackingData, phoneNumber, appsflyerId }) => {
      const { deviceKey } = await getDeviceKey();

      return await sendAppsflyerInstallAttribution({
        deviceKey,
        phoneNumber,
        trackingData,
        appsflyerId,
        platformName: Platform.OS,
      });
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
      return data;
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return mutation;
};

export default useAppsflyerInstallAttributionMutation;
