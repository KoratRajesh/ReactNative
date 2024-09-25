// updateInitData
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { retryCondition, retryDelayCondition } from '@utils';

import type { InitData } from '@types';
import useAuth from './useAuth';

// import Constants from 'expo-constants';

// const REQUEST_RETRY_COUNT: number =
// Constants.expoConfig?.extra?.requestRetryCount;

type Options = Omit<
  UseMutationOptions<Awaited<void>, unknown, { otp; phoneNumber }, InitData>,
  'mutationFn'
>;

const useSignInWithCustomOTPMutation = ({ ...options }: Options = {}) => {
  const clearAuthData = useAuth((auth) => auth.clearAuthData);
  const signInWithCustomOtp = useAuth((auth) => auth.signInWithCustomOTP);
  const useOTPMutation = useMutation({
    mutationFn: async ({ otp, phoneNumber }) => {
      return await signInWithCustomOtp(otp, phoneNumber);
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

export default useSignInWithCustomOTPMutation;
