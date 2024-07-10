import { deleteConnectedAccounts } from '@api';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { getDeviceKey, Logger } from '@utils';
import CryptoJS from 'crypto-js';
import remoteConfig from '@react-native-firebase/remote-config';

type MemeShareApi = typeof deleteConnectedAccounts;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

type MutationArgs = Omit<ApiParams, 'encrypted_device_id'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useDeleteConnectedAccounts = ({
  onSuccess,
  onError,
  ...options
}: Options) => {
  const mutation = useMutation({
    mutationFn: async ({ data }) => {
      const { deviceKey } = await getDeviceKey();
      const remoteSecret = remoteConfig()
        .getString('encryption_secret')
        .toString();
      const key = CryptoJS.enc.Utf8.parse(remoteSecret);
      const deviceData = { device_id: deviceKey };
      const enc = CryptoJS.AES.encrypt(JSON.stringify(deviceData), key, {
        mode: CryptoJS.mode.ECB,
      });
      return deleteConnectedAccounts({
        data,
        encrypted_device_id: enc.toString(),
      });
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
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

export default useDeleteConnectedAccounts;
