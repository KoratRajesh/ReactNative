import { memeDownload } from '@api';
import { useAuth } from '@hooks/auth';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MemeDownloadApi = typeof memeDownload;
type ApiParams = Parameters<MemeDownloadApi>[0];
type ApiReturnType = ReturnType<MemeDownloadApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useMemeDownloadMutation = ({ ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  // const queryClient = useQueryClient();

  const memeDownloadMutation = useMutation({
    mutationFn: (args) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return memeDownload({ authToken, ...args });
      //   return
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });

  return memeDownloadMutation;
};

export default useMemeDownloadMutation;
