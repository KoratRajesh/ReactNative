import { onAppOpenAttribution } from '@api';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { getDeviceKey, Logger } from '@utils';
import { Platform } from 'react-native';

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
  const mutation = useMutation({
    mutationFn: async ({ trackingData, phoneNumber }) => {
      const { deviceKey } = await getDeviceKey();

      return onAppOpenAttribution({
        deviceKey,
        phoneNumber,
        trackingData,

        platformName: Platform.OS,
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
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useAppOpenAttributionMutation;
