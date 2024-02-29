// updateInitData
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
// import Constants from 'expo-constants';

import type { InitData } from '@types';
import { useAuth } from './auth';
import { sendNotificationReadReceipt } from '@api';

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

    retry: 2,
    onError: (error: Error) => {
      if (error.message === 'Unauthorized') {
        clearAuthData();
      }
    },
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });

  return useInitMutation;
};

export default useNotificationReadMutation;
