import {
  Logger,
  getDeviceKey,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import CryptoJS from 'crypto-js';
import { getConnectedAccounts } from '@api';
import remoteConfig from '@react-native-firebase/remote-config';

type MemeShareApi = typeof getConnectedAccounts;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

type MutationArgs = Omit<ApiParams, 'encrypted_device_id'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useFetchConnectedAccounts = ({
  onSuccess,
  onError,
  ...options
}: Options) => {
  const mutation = useMutation({
    mutationFn: async ({ provider_meta, is_apple_login, apple_id_token }) => {
      const { deviceKey } = await getDeviceKey();
      const remoteSecret = remoteConfig()
        .getString('encryption_secret')
        .toString();
      const key = CryptoJS.enc.Utf8.parse(remoteSecret);
      const data = { device_id: deviceKey };
      const enc = CryptoJS.AES.encrypt(JSON.stringify(data), key, {
        mode: CryptoJS.mode.ECB,
      });
      return getConnectedAccounts({
        provider_meta,
        is_apple_login,
        encrypted_device_id: enc.toString(),
        apple_id_token,
      });
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        primitiveStorage.set(
          MetaInfoStorageKeys.UnderageDetails,
          JSON.stringify(data.oldUnderageAccountDetails)
        );
        onSuccess(data, variables, context);
      }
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

export default useFetchConnectedAccounts;
