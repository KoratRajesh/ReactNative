import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { retryCondition, retryDelayCondition } from '@utils';

import { screenShotMemeInteraction } from '@api';
import { useAuth } from '../auth';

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
      if (onMutate) onMutate(variables);
    },
    mutationFn: async ({ memeId, viewType }) => {
      if (!authToken) {
        return false;
      }
      screenShotMemeInteraction({ memeId, viewType, authToken });
      return true;
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) onSuccess(data, variables, context);
    },
    ...options,
  });

  return memeScreenshotMutation;
};

export default useScreenshotMemeMutation;
