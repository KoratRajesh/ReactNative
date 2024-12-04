import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import remoteConfig from '@react-native-firebase/remote-config';
import CryptoJS from 'crypto-js';
import { saveUnderageEmail } from '@api';

type API = typeof saveUnderageEmail;
type ApiParams = Parameters<API>[0];
type ApiReturnType = ReturnType<API>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const usePreAuthSaveEmailMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const encodeData = (data: string) => {
    const remoteSecret = remoteConfig()
      .getString('encryption_secret')
      .toString();
    const key = CryptoJS.enc.Utf8.parse(remoteSecret);
    const encryptedData = CryptoJS.AES.encrypt(JSON.stringify(data), key, {
      mode: CryptoJS.mode.ECB,
    });
    return encryptedData.toString();
  };

  const mutation = useMutation({
    mutationFn: async (payload) => {
      const encryptedEmail = encodeData(payload.encrypted_email);
      const encryptedUserId = encodeData(payload.encrypted_user_id);
      return await saveUnderageEmail({
        encrypted_email: encryptedEmail.toString(),
        encrypted_user_id: encryptedUserId.toString(),
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      if (onMutate) {
        onMutate(variables);
      }

      return true;
    },
    onError: (error, data, deletedMessages) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, data, deletedMessages);
      }
    },
    ...options,
  });

  return mutation;
};

export default usePreAuthSaveEmailMutation;
