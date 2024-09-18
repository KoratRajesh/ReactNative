// updateInitData
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { retryCondition, retryDelayCondition } from '@utils';

import type { InitData } from '@types';
import useAuth from './useAuth';

// import Constants from 'expo-constants';

// const REQUEST_RETRY_COUNT: number =
// Constants.expoConfig?.extra?.requestRetryCount;

type Options = Omit<
  UseMutationOptions<
    Awaited<{
      success: boolean;
      data: {
        send_otp_via_firebase: boolean;
      };
    }>,
    unknown,
    { phoneNumber; attempt },
    InitData
  >,
  'mutationFn'
>;

const useSendOtpMutation = ({ ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const clearAuthData = useAuth((auth) => auth.clearAuthData);
  const sendCustomOtp = useAuth((auth) => auth.sendCustomOtp);
  const useOTPMutation = useMutation({
    mutationFn: async ({ phoneNumber, attempt }) => {
      if (!authToken) {
        throw Error('no auth token');
      }
      return await sendCustomOtp(phoneNumber, attempt);
    },

    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error: Error) => {
      if (error.message === 'Unauthorized') {
        clearAuthData();
      }
    },

    ...options,
  });

  return useOTPMutation;
};

export default useSendOtpMutation;
