import Constants from 'expo-constants';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { useAuth } from '../auth';

import { saveDownloadMemeInteraction } from '@api';
import { saveMediaToGallery } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
type SaveDownloadMemeInteractionApi = typeof saveDownloadMemeInteraction;
type ApiParams = Parameters<SaveDownloadMemeInteractionApi>[0];

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {
  contentType: 'image' | 'video';
  contentUrl: string;
  memeId: number;
}

type Options = Omit<
  UseMutationOptions<void, unknown, MutationArgs>,
  'mutationFn'
>;

const useDownloadMemeMutation = (options: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const memeDownloadMutation = useMutation({
    mutationFn: async ({ contentType, contentUrl }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      await saveMediaToGallery({ type: contentType, url: contentUrl });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onSuccess: (_, { memeId }) => {
      if (authToken) {
        saveDownloadMemeInteraction({ authToken, memeId: memeId });
      }
    },
    ...options,
  });

  return memeDownloadMutation;
};

export default useDownloadMemeMutation;
