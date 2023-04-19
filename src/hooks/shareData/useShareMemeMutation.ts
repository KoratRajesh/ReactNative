import { memeShare } from '@api';
import { useAuth } from '@hooks/auth';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MemeShareApi = typeof memeShare;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useMemeShareMutation = ({ ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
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
    ...options,
  });

  return memeShareMutation;
};

export default useMemeShareMutation;
