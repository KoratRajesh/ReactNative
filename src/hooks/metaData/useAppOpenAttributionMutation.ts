import {
  Logger,
  QueryKeyGenerator,
  getDeviceKey,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { Platform } from 'react-native';
import { UserProfile } from '@types';
import { onAppOpenAttribution } from '@api';
import { useQueryClient } from '@providers';

type AppOpenAttributionAPI = typeof onAppOpenAttribution;
type ApiParams = Parameters<AppOpenAttributionAPI>[0];
type ApiReturnType = ReturnType<AppOpenAttributionAPI>;

interface MutationArgs extends ApiParams {
  phoneNumber?: string;
  trackingData?: Record<string, unknown>;
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useAppOpenAttributionMutation = ({ onError, ...options }: Options) => {
  const client = useQueryClient();
  const data = client.getQueryData<UserProfile>(QueryKeyGenerator.SelfUser());
  const userId = data
    ? data.userId !== 0
      ? data.userId
      : undefined
    : undefined;
  const mutation = useMutation({
    mutationFn: async ({ trackingData, phoneNumber, appsflyerId }) => {
      const { deviceKey } = await getDeviceKey();

      return onAppOpenAttribution({
        deviceKey,
        phoneNumber,
        trackingData,
        userId,
        platformName: Platform.OS,
        appsflyerId,
      });
    },
    onSuccess: (data) => {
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

export default useAppOpenAttributionMutation;
