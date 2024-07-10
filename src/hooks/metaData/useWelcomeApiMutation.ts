import { getCountryCode } from '@api';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { getDeviceKey, Logger } from '@utils';
import { Platform } from 'react-native';

type MemeShareApi = typeof getCountryCode;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends ApiParams {
  phoneNumber?: string;
  trackingData?: Record<string, unknown>;
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useWelcomeApiMutation = ({ onSuccess, onError, ...options }: Options) => {
  const mutation = useMutation({
    mutationFn: async ({ trackingData, phoneNumber, appsflyerId }) => {
      const { deviceKey } = await getDeviceKey();

      return getCountryCode({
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
      return data.countryCode;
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

export default useWelcomeApiMutation;
