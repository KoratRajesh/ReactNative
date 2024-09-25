// updateInitData
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { retryCondition, retryDelayCondition } from '@utils';

import type { InitData } from '@types';
import { sendNotificationReadReceipt } from '@api';
import { useAuth } from './auth';

// import Constants from 'expo-constants';

// const REQUEST_RETRY_COUNT: number =
// Constants.expoConfig?.extra?.requestRetryCount;

type notificationReadReceiptAPI = typeof sendNotificationReadReceipt;
type ApiParams = Parameters<notificationReadReceiptAPI>[0];
type UserData = Omit<ApiParams, 'authToken'>;
type ApiReturnType = ReturnType<notificationReadReceiptAPI>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, UserData, InitData>,
  'mutationFn'
>;

const useNotificationReadMutation = ({ ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const clearAuthData = useAuth((auth) => auth.clearAuthData);
  const useInitMutation = useMutation({
    mutationFn: async ({ campaignCode, instanceCode, openBy }) => {
      if (!authToken) {
        throw Error('no auth token');
      }
      return await sendNotificationReadReceipt({
        campaignCode,
        instanceCode,
        openBy,
        authToken,
      });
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

  return useInitMutation;
};

export default useNotificationReadMutation;
