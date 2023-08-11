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
  UseMutationOptions<boolean, unknown, MutationArgs>,
  'mutationFn'
>;

const useDownloadMemeMutation = ({
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);

  const memeDownloadMutation = useMutation({
    onMutate: async (variables) => {
      console.log('variables', variables);
      if (onMutate) onMutate(variables);
    },
    mutationFn: async ({ contentType, contentUrl }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      saveMediaToGallery({ type: contentType, url: contentUrl });
      return true;
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,

    onSuccess: (data, variables, context) => {
      const id = variables.memeId;
      if (authToken) {
        saveDownloadMemeInteraction({ authToken, memeId: id });
      }
      if (onSuccess) onSuccess(data, variables, context);
    },
    ...options,
  });

  return memeDownloadMutation;
};

export default useDownloadMemeMutation;
