import Constants from 'expo-constants';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { useAuth } from '../auth';

import { screenShotMemeInteraction } from '@api';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
type ScreenshotMemeInteractionAPI = typeof screenShotMemeInteraction;
type ApiParams = Parameters<ScreenshotMemeInteractionAPI>[0];

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {
  viewType: string;
}

type Options = Omit<
  UseMutationOptions<boolean, unknown, MutationArgs>,
  'mutationFn'
>;

const useScreenshotMemeMutation = ({
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);

  const memeScreenshotMutation = useMutation({
    onMutate: async (variables) => {
      console.log('variables', variables);
      if (onMutate) onMutate(variables);
    },
    mutationFn: async ({ memeId, viewType }) => {
      if (!authToken) {
        return false;
      }
      screenShotMemeInteraction({ memeId, viewType, authToken });
      return true;
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,

    onSuccess: (data, variables, context) => {
      if (onSuccess) onSuccess(data, variables, context);
    },
    ...options,
  });

  return memeScreenshotMutation;
};

export default useScreenshotMemeMutation;
