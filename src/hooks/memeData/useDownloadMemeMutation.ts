import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { downloadUgcMemeInteraction, saveDownloadMemeInteraction } from '@api';
import {
  retryCondition,
  retryDelayCondition,
  saveMediaToGallery,
} from '@utils';

import { useAuth } from '../auth';

type SaveDownloadMemeInteractionApi = typeof saveDownloadMemeInteraction;
type ApiParams = Parameters<SaveDownloadMemeInteractionApi>[0];

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {
  contentType: 'image' | 'video';
  contentUrl: string;
  memeId: number;
  flow: 'post' | 'ugc';
}

type Options = Omit<
  UseMutationOptions<boolean, unknown, MutationArgs>,
  'mutationFn'
>;

const useDownloadMemeMutation = ({
  onSuccess,
  onMutate,
  onError,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);

  const memeDownloadMutation = useMutation({
    onMutate: async (variables) => {
      if (onMutate) onMutate(variables);
    },
    mutationFn: async ({ contentType, contentUrl, memeId, flow }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (onMutate) {
        onMutate({ contentType, contentUrl, memeId, flow });
      }
      return await saveMediaToGallery({ type: contentType, url: contentUrl });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },

    onSuccess: (data, variables, context) => {
      const id = variables.memeId;
      const flow = variables.flow;
      if (authToken) {
        if (flow === 'ugc') {
          downloadUgcMemeInteraction({ authToken, memeId: id });
        } else {
          saveDownloadMemeInteraction({ authToken, memeId: id });
        }
      }
      if (onSuccess) onSuccess(data ?? false, variables, context);
    },
    onError: (a, b, c) => {
      if (onError) {
        onError(a, b, c);
      }
    },
    ...options,
  });

  return memeDownloadMutation;
};

export default useDownloadMemeMutation;
