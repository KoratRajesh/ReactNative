import { memeDownload } from '@api';
import { BottomSheetRef } from '@components';
import { useAuth } from '@hooks/auth';
import { saveMediaToGallery } from '@navigation/flows/PostOnboarding/screens/MemeShare';
import { useToast } from '@providers';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { RefObject } from 'react';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MemeDownloadApi = typeof memeDownload;
type ApiParams = Parameters<MemeDownloadApi>[0];
type ApiReturnType = ReturnType<MemeDownloadApi>;

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {
  ref: RefObject<BottomSheetRef | null>;
  item: { id: number; name: string; url: string; type: 'image' | 'video' };
}
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useMemeDownloadMutation = ({ ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const showToast = useToast();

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
    onMutate: ({ ref }) => {
      showToast({ label: 'Downloading', type: 'notification' });
      setTimeout(() => {
        ref?.current?.close();
      }, 1000);
    },
    onSuccess: (_, { item }) => {
      const { url, type } = item;
      saveMediaToGallery({ type, url });

      showToast({ label: 'Meme Downloaded!', type: 'notification' });
    },
    ...options,
  });

  return memeDownloadMutation;
};

export default useMemeDownloadMutation;
