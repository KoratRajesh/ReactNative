import {
  Logger,
  getDeviceKey,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { Platform } from 'react-native';
import { sendAdjustAppOpenAttribution } from '@api';

type AdjustApi = typeof sendAdjustAppOpenAttribution;
type ApiParams = Parameters<AdjustApi>[0];
type ApiReturnType = ReturnType<AdjustApi>;

interface MutationArgs extends ApiParams {
  phoneNumber?: string;
  trackingData: Record<string, unknown>;
  adjustId: string;
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useAdjustAppOpenAttributionMutation = ({
  onSuccess,
  onError,
  ...options
}: Options) => {
  const mutation = useMutation({
    mutationFn: async ({ trackingData, adjustId }) => {
      const { deviceKey } = await getDeviceKey();

      return await sendAdjustAppOpenAttribution({
        deviceKey,

        trackingData,
        adjustId,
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

export default useAdjustAppOpenAttributionMutation;
