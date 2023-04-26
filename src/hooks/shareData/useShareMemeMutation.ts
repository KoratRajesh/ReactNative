import { memeShare } from '@api';
import { BottomSheetRef } from '@components';
import { useAuth } from '@hooks/auth';
import { useToast } from '@providers';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { RefObject } from 'react';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MemeShareApi = typeof memeShare;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {
  ref: RefObject<BottomSheetRef> | null;
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useMemeShareMutation = ({ ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const showToast = useToast();
  // const queryClient = useQueryClient();

  const memeShareMutation = useMutation({
    mutationFn: (args) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return memeShare({ authToken, ...args });
      //   return
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onSuccess: (_, { ref }) => {
      showToast({ label: 'Shared Successfully!', type: 'success' });
      setTimeout(() => {
        ref?.current?.close();
      }, 1000);
    },
    ...options,
  });

  return memeShareMutation;
};

export default useMemeShareMutation;
