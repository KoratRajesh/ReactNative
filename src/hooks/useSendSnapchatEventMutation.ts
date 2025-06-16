import * as Crypto from 'expo-crypto';

import { Logger, QueryKeyGenerator } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { UserProfile } from '@types';
import { sendSnapchatConversionEvent } from '@api';
import { useAuth } from '@hooks/auth';
import { useFetchInitData } from './misc';
import { useQueryClient } from '@providers';

type SnapchatConversionEvent = typeof sendSnapchatConversionEvent;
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
      if (loginMethod?.includes('+')) {
        hashedPhoneNo = loginMethod.replace('+', '').toLowerCase();
        hashedPhoneNo = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          hashedPhoneNo
        );
      } else {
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
      return sendSnapchatConversionEvent({
        eventName,
        timestamp: Date.now(),
        hashedEmail: hashedEmail,
        hashedPhoneNo: hashedPhoneNo,
        hashedName,
        snapAppId: creds?.snapAppId ?? '',
        snapchatToken: creds?.snapchatToken ?? '',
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
