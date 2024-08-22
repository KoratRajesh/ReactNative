import { sendFacebookConversionEvent } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { UserProfile } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';
import * as Crypto from 'expo-crypto';
import { useFetchInitData } from './misc';
type SnapchatConversionEvent = typeof sendFacebookConversionEvent;
type ApiParams = Parameters<SnapchatConversionEvent>[0];
type ApiReturnType = ReturnType<SnapchatConversionEvent>;

interface MutationArgs {
  eventName: ApiParams['eventName'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useSendSnapchatMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const { data: creds } = useFetchInitData({
    select: (data) => data.credentials,
  });

  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ eventName }) => {
      const data = queryClient.getQueryData<UserProfile>(
        QueryKeyGenerator.SelfUser()
      );
      const loginMethod = data?.userLoginMethod;
      let hashedEmail;
      let hashedPhoneNo;
      if (!loginMethod) {
        hashedEmail = '';
        hashedPhoneNo = '';
      } else if (loginMethod && loginMethod?.includes('+')) {
        hashedPhoneNo = loginMethod.replace('+', '').toLowerCase();
        hashedPhoneNo = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          hashedPhoneNo
        );
      } else if (loginMethod) {
        hashedEmail = loginMethod?.toLowerCase();
        hashedEmail = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          hashedEmail
        );
      }
      const hashedName = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        data?.firstName
          .toLowerCase()
          .replace(/[&/\\#, +()$~%.'":*?<>{}]/g, '') ?? ''
      );
      const hashedGender = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        data?.gender == 'Female' ? 'f' : data?.gender === 'Male' ? 'm' : 'nb'
      );

      return sendFacebookConversionEvent({
        eventName,
        hashedEmail: hashedEmail,
        hashedPhoneNo: hashedPhoneNo,
        hashedName,
        hashedGender,
        fbAccessToken: creds?.fbAccessToken ?? '',
      });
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

export default useSendSnapchatMutation;
